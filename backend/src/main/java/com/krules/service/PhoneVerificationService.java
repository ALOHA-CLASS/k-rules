package com.krules.service;

import com.krules.entity.PhoneVerification;
import com.krules.entity.User;
import com.krules.repository.PhoneVerificationRepository;
import com.krules.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * 전화번호 본인인증 서비스.
 *
 *  1) 요청: 6자리 랜덤 코드 → DB 저장 → Aligo SMS 로 발송
 *  2) 확인: 사용자가 제출한 코드와 DB 값 비교 → users.phone/phoneVerified 갱신
 *
 *  * 한 번호는 다른 사용자에게 이미 인증되어 있으면 재사용 불가 (투표 부정 방지)
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PhoneVerificationService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final PhoneVerificationRepository verificationRepository;
    private final UserRepository userRepository;
    private final SmsService smsService;

    @Value("${phone-verification.expire-minutes:5}")
    private int expireMinutes;

    @Value("${phone-verification.daily-limit:10}")
    private int dailyLimit;

    /** 인증 코드 발송 */
    @Transactional
    public void requestCode(Long userId, String rawPhone) {
        String phone = normalize(rawPhone);
        if (phone.isBlank()) {
            throw new IllegalArgumentException("전화번호를 입력해주세요.");
        }

        // 다른 사용자가 이미 이 번호로 인증 완료한 경우 차단
        Optional<User> owner = userRepository.findByPhoneAndPhoneVerifiedTrue(phone);
        if (owner.isPresent() && !owner.get().getId().equals(userId)) {
            throw new IllegalStateException("이미 다른 계정에서 인증된 번호입니다.");
        }

        // 1일 제한
        long recent = verificationRepository.countByUserIdAndCreatedAtAfter(
                userId, LocalDateTime.now().minusDays(1));
        if (recent >= dailyLimit) {
            throw new IllegalStateException("하루 최대 " + dailyLimit + "회까지 인증 요청이 가능합니다.");
        }

        String code = String.format("%06d", RANDOM.nextInt(1_000_000));

        PhoneVerification pv = new PhoneVerification();
        pv.setUserId(userId);
        pv.setPhone(phone);
        pv.setCode(code);
        pv.setVerified(false);
        pv.setExpiresAt(LocalDateTime.now().plusMinutes(expireMinutes));
        verificationRepository.save(pv);

        String message = "[국룰] 본인확인 인증번호는 [" + code + "] 입니다. " + expireMinutes + "분 이내에 입력해주세요.";
        Map<String, Object> result = smsService.send(phone, message, "국룰 본인인증");

        Object code_ = result.get("result_code");
        if (code_ == null || !"1".equals(String.valueOf(code_))) {
            log.warn("SMS 전송 결과가 성공이 아닙니다. result={}", result);
        }
    }

    /** 인증 코드 확인 */
    @Transactional
    public void verifyCode(Long userId, String rawPhone, String code) {
        String phone = normalize(rawPhone);
        PhoneVerification pv = verificationRepository
                .findTopByUserIdAndPhoneOrderByCreatedAtDesc(userId, phone)
                .orElseThrow(() -> new IllegalStateException("발송된 인증 요청이 없습니다."));

        if (Boolean.TRUE.equals(pv.getVerified())) {
            applyToUser(userId, phone);
            return;
        }
        if (pv.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new IllegalStateException("인증 코드가 만료되었습니다. 다시 요청해주세요.");
        }
        if (!pv.getCode().equals(code)) {
            throw new IllegalArgumentException("인증번호가 일치하지 않습니다.");
        }

        pv.setVerified(true);
        pv.setVerifiedAt(LocalDateTime.now());
        verificationRepository.save(pv);

        applyToUser(userId, phone);
    }

    private void applyToUser(Long userId, String phone) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalStateException("사용자를 찾을 수 없습니다."));

        // 다른 사용자에 이미 인증된 번호인지 재검사
        Optional<User> owner = userRepository.findByPhoneAndPhoneVerifiedTrue(phone);
        if (owner.isPresent() && !owner.get().getId().equals(userId)) {
            throw new IllegalStateException("이미 다른 계정에서 인증된 번호입니다.");
        }

        user.setPhone(phone);
        user.setPhoneVerified(true);
        userRepository.save(user);
    }

    private String normalize(String phone) {
        if (phone == null) return "";
        return phone.replaceAll("[^0-9]", "");
    }

    /* ================= 회원가입 플로우 (userId 없음) ================= */

    /**
     * 회원가입용 인증 코드 발송 (userId 없음).
     * 이미 인증 완료된 다른 사용자의 번호라면 차단.
     */
    @Transactional
    public void requestCodeForSignup(String rawPhone) {
        String phone = normalize(rawPhone);
        if (phone.isBlank()) throw new IllegalArgumentException("전화번호를 입력해주세요.");

        if (userRepository.existsByPhoneAndPhoneVerifiedTrue(phone)) {
            throw new IllegalStateException("이미 가입된 전화번호입니다.");
        }

        long recent = verificationRepository.countByUserIdIsNullAndPhoneAndCreatedAtAfter(
                phone, LocalDateTime.now().minusDays(1));
        if (recent >= dailyLimit) {
            throw new IllegalStateException("하루 최대 " + dailyLimit + "회까지 인증 요청이 가능합니다.");
        }

        String code = String.format("%06d", RANDOM.nextInt(1_000_000));

        PhoneVerification pv = new PhoneVerification();
        pv.setUserId(null); // 회원가입 플로우
        pv.setPhone(phone);
        pv.setCode(code);
        pv.setVerified(false);
        pv.setExpiresAt(LocalDateTime.now().plusMinutes(expireMinutes));
        verificationRepository.save(pv);

        String message = "[국룰] 회원가입 인증번호 [" + code + "] - " + expireMinutes + "분 이내 입력";
        Map<String, Object> result = smsService.send(phone, message, "국룰 회원가입");

        Object rc = result.get("result_code");
        if (rc == null || !"1".equals(String.valueOf(rc))) {
            log.warn("SMS 전송 결과 성공 아님. result={}", result);
        }
    }

    /**
     * 회원가입용 인증 코드 확인.
     * 성공 시 verifyToken 을 발급하고 반환한다. 이 토큰을 회원가입 요청 시 함께 제출해야 함.
     */
    @Transactional
    public String verifyCodeForSignup(String rawPhone, String code) {
        String phone = normalize(rawPhone);
        PhoneVerification pv = verificationRepository
                .findTopByUserIdIsNullAndPhoneOrderByCreatedAtDesc(phone)
                .orElseThrow(() -> new IllegalStateException("발송된 인증 요청이 없습니다."));

        if (Boolean.TRUE.equals(pv.getVerified()) && pv.getVerifyToken() != null) {
            return pv.getVerifyToken();
        }
        if (pv.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new IllegalStateException("인증 코드가 만료되었습니다. 다시 요청해주세요.");
        }
        if (!pv.getCode().equals(code)) {
            throw new IllegalArgumentException("인증번호가 일치하지 않습니다.");
        }

        String token = UUID.randomUUID().toString().replace("-", "");
        pv.setVerified(true);
        pv.setVerifiedAt(LocalDateTime.now());
        pv.setVerifyToken(token);
        verificationRepository.save(pv);
        return token;
    }

    /**
     * 회원가입 커밋 시점에 verifyToken 을 소비하여 유효성 검사.
     * 토큰-번호 쌍이 일치하고 verified 여야 한다. 사용된 토큰은 즉시 무효화.
     *
     * @return 정규화된 전화번호
     */
    @Transactional
    public String consumeSignupToken(String rawPhone, String verifyToken) {
        if (verifyToken == null || verifyToken.isBlank()) {
            throw new IllegalArgumentException("전화번호 인증이 필요합니다.");
        }
        String phone = normalize(rawPhone);
        PhoneVerification pv = verificationRepository
                .findByVerifyTokenAndPhoneAndVerifiedTrue(verifyToken, phone)
                .orElseThrow(() -> new IllegalArgumentException("유효하지 않은 전화번호 인증 정보입니다."));

        if (userRepository.existsByPhoneAndPhoneVerifiedTrue(phone)) {
            throw new IllegalStateException("이미 가입된 전화번호입니다.");
        }
        // 토큰 무효화 (1회성)
        pv.setVerifyToken(null);
        verificationRepository.save(pv);
        return phone;
    }
}
