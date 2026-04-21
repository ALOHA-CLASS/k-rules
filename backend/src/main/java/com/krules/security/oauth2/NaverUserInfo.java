package com.krules.security.oauth2;

import java.util.Map;

public class NaverUserInfo implements OAuth2UserInfo {

    private final Map<String, Object> response;

    @SuppressWarnings("unchecked")
    public NaverUserInfo(Map<String, Object> attributes) {
        // Naver 는 response 맵 안에 실제 사용자 정보가 담김
        this.response = (Map<String, Object>) attributes.get("response");
    }

    @Override public String getProvider()     { return "naver"; }
    @Override public String getSocialId()     { return (String) response.get("id"); }
    @Override public String getEmail()        { return (String) response.get("email"); }
    @Override public String getName()         { return (String) response.get("name"); }
    @Override public String getProfileImage() { return (String) response.get("profile_image"); }
}
