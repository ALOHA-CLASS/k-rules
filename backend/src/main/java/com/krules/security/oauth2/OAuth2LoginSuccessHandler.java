package com.krules.security.oauth2;

import com.krules.util.JwtUtil;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;

/**
 * OAuth2 인증 성공 → JWT 토큰을 발급하여 프론트에 전달.
 * 프론트는 /oauth2/redirect?token=... 로 들어와 토큰을 localStorage 에 저장.
 *
 * 마이페이지 소셜 연동 완료 플로우라면 token 없이 ?linked={provider} 로 리다이렉트.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class OAuth2LoginSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final JwtUtil jwtUtil;

    @Value("${app.oauth2.authorized-redirect-uri}")
    private String authorizedRedirectUri;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication)
            throws IOException, ServletException {

        HttpSession session = request.getSession(false);
        String linkedProvider = session != null
                ? (String) session.getAttribute(CustomOAuth2UserService.SESSION_LINK_COMPLETE)
                : null;

        if (session != null && linkedProvider != null) {
            session.removeAttribute(CustomOAuth2UserService.SESSION_LINK_COMPLETE);
            String target = UriComponentsBuilder.fromUriString(authorizedRedirectUri)
                    .queryParam("linked", linkedProvider)
                    .build().toUriString();
            log.info("OAuth2 연동 완료 후 리다이렉트: {}", target);
            getRedirectStrategy().sendRedirect(request, response, target);
            return;
        }

        CustomOAuth2User principal = (CustomOAuth2User) authentication.getPrincipal();
        String token = jwtUtil.generateToken(principal.getUser());

        String target = UriComponentsBuilder.fromUriString(authorizedRedirectUri)
                .queryParam("token", token)
                .queryParam("username", principal.getUser().getUsername())
                .queryParam("role", principal.getUser().getRole().name())
                .build()
                .encode()
                .toUriString();

        log.info("OAuth2 로그인 성공, 프론트 리다이렉트: {}", target);
        getRedirectStrategy().sendRedirect(request, response, target);
    }
}
