package com.krules.security.oauth2;

import com.krules.entity.User;
import com.krules.entity.UserSocial;
import com.krules.repository.UserRepository;
import com.krules.repository.UserSocialRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * OAuth2 소셜 로그인 처리 서비스.
 *
 *  1) 일반 소셜 로그인
 *     - user_social 조회 → 연동된 사용자가 있으면 해당 사용자로 인증
 *     - 없으면 랜덤 계정 자동 생성 + user_social 연동
 *
 *  2) 마이페이지 소셜 연동 요청 (세션에 social_link_userId 가 있음)
 *     - 이미 다른 사용자에 연동되어 있으면 에러
 *     - 본인에게 연동 추가 후 기존 로그인 사용자로 인증 유지
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    public static final String SESSION_LINK_USER_ID  = "oauth2_link_user_id";
    public static final String SESSION_LINK_COMPLETE = "oauth2_link_complete";

    private final UserRepository userRepository;
    private final UserSocialRepository userSocialRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(userRequest);
        String registrationId = userRequest.getClientRegistration().getRegistrationId();
        Map<String, Object> attributes = oAuth2User.getAttributes();

        OAuth2UserInfo userInfo = OAuth2UserInfo.of(registrationId, attributes);
        log.info("OAuth2 loadUser - provider={}, socialId={}", userInfo.getProvider(), userInfo.getSocialId());

        Long linkUserId = getLinkUserIdFromSession();
        if (linkUserId != null) {
            return handleLinkRequest(linkUserId, userInfo, attributes);
        }
        return handleLoginRequest(userInfo, attributes);
    }

    /** 마이페이지 소셜 연동 */
    private OAuth2User handleLinkRequest(Long linkUserId, OAuth2UserInfo userInfo, Map<String, Object> attributes) {
        String provider = userInfo.getProvider();
        String socialId = userInfo.getSocialId();

        Optional<UserSocial> existing = userSocialRepository.findByProviderAndSocialId(provider, socialId);
        if (existing.isPresent()) {
            if (!existing.get().getUser().getId().equals(linkUserId)) {
                throw new OAuth2AuthenticationException(
                        new OAuth2Error("social_already_linked"),
                        "이미 다른 계정에 연동된 소셜 계정입니다.");
            }
            log.info("이미 본인에게 연동된 소셜 계정 - userId={}, provider={}", linkUserId, provider);
        } else {
            User user = userRepository.findById(linkUserId)
                    .orElseThrow(() -> new OAuth2AuthenticationException("기존 사용자 정보를 찾을 수 없습니다."));
            UserSocial social = new UserSocial();
            social.setUser(user);
            social.setProvider(provider);
            social.setSocialId(socialId);
            social.setSocialEmail(userInfo.getEmail());
            social.setSocialName(userInfo.getName());
            social.setProfileImage(userInfo.getProfileImage());
            userSocialRepository.save(social);
            log.info("소셜 연동 저장 - userId={}, provider={}", linkUserId, provider);
        }

        setSessionAttribute(SESSION_LINK_COMPLETE, provider);

        User user = userRepository.findById(linkUserId)
                .orElseThrow(() -> new OAuth2AuthenticationException("기존 사용자 정보를 찾을 수 없습니다."));
        return new CustomOAuth2User(user, attributes);
    }

    /** 일반 소셜 로그인 */
    private OAuth2User handleLoginRequest(OAuth2UserInfo userInfo, Map<String, Object> attributes) {
        String provider = userInfo.getProvider();
        String socialId = userInfo.getSocialId();

        Optional<UserSocial> existing = userSocialRepository.findByProviderAndSocialId(provider, socialId);

        User user;
        if (existing.isPresent()) {
            // 프록시 회피: UserSocial.user 는 LAZY 이므로 반드시 repository 로 재로드
            Long userId = existing.get().getUser().getId();
            user = userRepository.findById(userId)
                    .orElseThrow(() -> new OAuth2AuthenticationException("연동된 사용자를 찾을 수 없습니다."));
            log.info("소셜 로그인 성공 - userId={}, provider={}", user.getId(), provider);
        } else {
            user = createSocialUser(userInfo);
            UserSocial social = new UserSocial();
            social.setUser(user);
            social.setProvider(provider);
            social.setSocialId(socialId);
            social.setSocialEmail(userInfo.getEmail());
            social.setSocialName(userInfo.getName());
            social.setProfileImage(userInfo.getProfileImage());
            userSocialRepository.save(social);
            log.info("소셜 신규가입 - username={}, provider={}", user.getUsername(), provider);
        }

        // userAuths 초기화 (EAGER 이지만 안전하게 접근해 프록시 문제 회피)
        user.getAuthorities();
        return new CustomOAuth2User(user, attributes);
    }

    private User createSocialUser(OAuth2UserInfo info) {
        // 유니크 username 생성
        String username = info.getProvider() + "_" +
                UUID.randomUUID().toString().replace("-", "").substring(0, 12);

        // 이메일이 없는 소셜(kakao 기본 등)은 가짜 이메일 생성 (유니크 제약 회피)
        String email = info.getEmail();
        if (email == null || email.isBlank()) {
            email = username + "@" + info.getProvider() + ".social";
        }
        // 이메일이 이미 사용 중이면 사용자 자동 매칭 대신 고유값 생성
        if (userRepository.existsByEmail(email)) {
            email = username + "_" + System.currentTimeMillis() + "@" + info.getProvider() + ".social";
        }

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        user.setProvider(info.getProvider());
        user.setName(info.getName() != null ? info.getName() : username);
        user.setNickname(info.getName());
        user.setProfileImage(info.getProfileImage());
        user.setPhoneVerified(false); // 소셜 가입자는 마이페이지에서 전화인증 필수
        user.assignRole(User.Role.USER);
        return userRepository.save(user);
    }

    /* ------------ 세션 유틸 ------------- */

    private Long getLinkUserIdFromSession() {
        try {
            ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attrs == null) return null;
            HttpServletRequest request = attrs.getRequest();
            HttpSession session = request.getSession(false);
            if (session == null) return null;
            Long userId = (Long) session.getAttribute(SESSION_LINK_USER_ID);
            if (userId != null) session.removeAttribute(SESSION_LINK_USER_ID);
            return userId;
        } catch (Exception e) {
            log.warn("세션에서 {} 조회 실패", SESSION_LINK_USER_ID, e);
            return null;
        }
    }

    private void setSessionAttribute(String key, Object value) {
        try {
            ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attrs != null) {
                attrs.getRequest().getSession().setAttribute(key, value);
            }
        } catch (Exception e) {
            log.warn("세션 속성 설정 실패 key={}", key, e);
        }
    }
}
