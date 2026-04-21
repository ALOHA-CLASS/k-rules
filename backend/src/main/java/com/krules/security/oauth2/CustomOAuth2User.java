package com.krules.security.oauth2;

import com.krules.entity.User;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.core.user.OAuth2User;

import java.util.Collection;
import java.util.List;
import java.util.Map;

/**
 * 로컬 User 와 OAuth2User 를 통합하는 Principal.
 * OAuth2 SuccessHandler 에서 이 객체로부터 user.username 을 추출하여 JWT 를 발급한다.
 */
public class CustomOAuth2User implements OAuth2User {

    private final User user;
    private final Map<String, Object> attributes;

    public CustomOAuth2User(User user, Map<String, Object> attributes) {
        this.user = user;
        this.attributes = attributes;
    }

    public User getUser() {
        return user;
    }

    @Override
    public Map<String, Object> getAttributes() {
        return attributes;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        // User.getAuthorities() 는 userAuths 컬렉션 우선, 없으면 role 필드 fallback
        Collection<? extends GrantedAuthority> fromUser = user.getAuthorities();
        if (fromUser != null && !fromUser.isEmpty()) return fromUser;
        return List.of(new SimpleGrantedAuthority(
                "ROLE_" + (user.getRole() != null ? user.getRole().name() : "USER")));
    }

    @Override
    public String getName() {
        return user.getUsername();
    }
}
