package com.krules.repository;

import com.krules.entity.PhoneVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface PhoneVerificationRepository extends JpaRepository<PhoneVerification, Long> {

    /** 최신 요청 1건 */
    Optional<PhoneVerification> findTopByUserIdAndPhoneOrderByCreatedAtDesc(Long userId, String phone);

    /** 회원가입 플로우 (userId is null) 최신 요청 1건 */
    Optional<PhoneVerification> findTopByUserIdIsNullAndPhoneOrderByCreatedAtDesc(String phone);

    /** 인증 완료된 번호가 이미 다른 사용자에게 등록된 경우 차단용 */
    boolean existsByPhoneAndVerifiedTrue(String phone);

    long countByUserIdAndCreatedAtAfter(Long userId, LocalDateTime from);

    /** 회원가입 플로우 일일 제한 */
    long countByUserIdIsNullAndPhoneAndCreatedAtAfter(String phone, LocalDateTime from);

    /** 검증 토큰으로 확인 */
    Optional<PhoneVerification> findByVerifyTokenAndPhoneAndVerifiedTrue(String verifyToken, String phone);
}
