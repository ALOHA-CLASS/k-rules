package com.krules.security.oauth2;

import java.util.Map;

/**
 * OAuth2 제공자별 사용자 정보 추출 인터페이스
 */
public interface OAuth2UserInfo {

    String getProvider();
    String getSocialId();
    String getEmail();
    String getName();
    String getProfileImage();

    static OAuth2UserInfo of(String provider, Map<String, Object> attributes) {
        return switch (provider) {
            case "google" -> new GoogleUserInfo(attributes);
            case "naver"  -> new NaverUserInfo(attributes);
            case "kakao"  -> new KakaoUserInfo(attributes);
            default -> throw new IllegalArgumentException("지원하지 않는 소셜 로그인입니다: " + provider);
        };
    }
}
