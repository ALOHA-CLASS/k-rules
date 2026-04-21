package com.krules.config;

import com.krules.entity.User;
import com.krules.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * 관리자/테스트 계정이 없으면 자동 생성한다 (멱등).
 *  - admin / 123456 (ROLE_ADMIN + ROLE_USER)
 *  - testuser / user123 (ROLE_USER)
 */
@Slf4j
@Configuration
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        ensureUser("admin",    "admin@krules.com", "123456", User.Role.ADMIN, true);
        ensureUser("testuser", "user@krules.com",  "user123", User.Role.USER, false);
    }

    private void ensureUser(String username, String email, String rawPassword,
                            User.Role role, boolean phoneVerified) {
        if (userRepository.existsByUsername(username)) {
            log.info("계정 이미 존재: {} (SKIP)", username);
            return;
        }
        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setName(username);
        user.setNickname(username);
        user.setPhoneVerified(phoneVerified);
        user.setBlocked(false);
        user.setEnabled(true);
        user.setProvider("LOCAL");
        user.assignRole(role);
        // 관리자는 ROLE_USER 도 함께 보유
        if (role == User.Role.ADMIN) {
            user.addRole(User.Role.USER);
        }
        userRepository.save(user);
        log.info("기본 계정 생성: {} / {} (권한: {})", username, rawPassword,
                user.getUserAuths().stream().map(ua -> ua.getAuth()).toList());
    }
}
