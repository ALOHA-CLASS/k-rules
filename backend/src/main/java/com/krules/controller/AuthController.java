package com.krules.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.krules.dto.JwtResponse;
import com.krules.dto.LoginRequest;
import com.krules.dto.RegisterRequest;
import com.krules.entity.User;
import com.krules.repository.UserRepository;
import com.krules.service.PhoneVerificationService;
import com.krules.util.JwtUtil;

import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "*", maxAge = 3600)
@Tag(name = "인증", description = "사용자 인증 관련 API")
public class AuthController {

    @Autowired private AuthenticationManager authenticationManager;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtUtil jwtUtil;
    @Autowired private PhoneVerificationService phoneVerificationService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    loginRequest.getUsername(),
                    loginRequest.getPassword()
                )
            );

            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            User user = userRepository.findByUsername(userDetails.getUsername()).orElseThrow();

            String jwt = jwtUtil.generateToken(userDetails);

            return ResponseEntity.ok(new JwtResponse(
                jwt,
                user.getUsername(),
                user.getEmail(),
                user.getRole().name(),
                user.getNickname(),
                user.getName()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("success", false, "message", "아이디 또는 비밀번호가 올바르지 않습니다."));
        }
    }

    /* ================= 회원가입 플로우 ================= */

    @GetMapping("/check-username")
    public ResponseEntity<?> checkUsername(@RequestParam("username") String username) {
        boolean available = username != null && !username.isBlank()
                && !userRepository.existsByUsername(username.trim());
        return ResponseEntity.ok(Map.of("available", available));
    }

    @GetMapping("/check-email")
    public ResponseEntity<?> checkEmail(@RequestParam("email") String email) {
        boolean available = email != null && !email.isBlank()
                && !userRepository.existsByEmail(email.trim());
        return ResponseEntity.ok(Map.of("available", available));
    }

    @PostMapping("/signup/phone/request")
    public ResponseEntity<?> requestSignupPhoneCode(@RequestBody Map<String, String> body) {
        phoneVerificationService.requestCodeForSignup(body.get("phone"));
        return ResponseEntity.ok(Map.of("success", true, "message", "인증번호를 발송했습니다."));
    }

    @PostMapping("/signup/phone/verify")
    public ResponseEntity<?> verifySignupPhoneCode(@RequestBody Map<String, String> body) {
        String token = phoneVerificationService.verifyCodeForSignup(body.get("phone"), body.get("code"));
        return ResponseEntity.ok(Map.of("success", true, "phoneVerifyToken", token));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
        if (req.getUsername() == null || req.getUsername().length() < 3) {
            return ResponseEntity.badRequest().body(Map.of("message", "아이디는 3자 이상이어야 합니다."));
        }
        if (req.getPassword() == null || req.getPassword().length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("message", "비밀번호는 6자 이상이어야 합니다."));
        }
        if (userRepository.existsByUsername(req.getUsername())) {
            return ResponseEntity.badRequest().body(Map.of("message", "이미 사용 중인 아이디입니다."));
        }
        if (req.getEmail() == null || req.getEmail().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "이메일을 입력해주세요."));
        }
        if (userRepository.existsByEmail(req.getEmail())) {
            return ResponseEntity.badRequest().body(Map.of("message", "이미 사용 중인 이메일입니다."));
        }

        // 전화번호 인증 토큰 소비 (일치/미사용/인증완료 검증)
        String phone;
        try {
            phone = phoneVerificationService.consumeSignupToken(req.getPhone(), req.getPhoneVerifyToken());
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }

        User user = new User();
        user.setUsername(req.getUsername().trim());
        user.setEmail(req.getEmail().trim());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setName(req.getNickname() != null ? req.getNickname() : req.getUsername());
        user.setNickname(req.getNickname() != null ? req.getNickname() : req.getUsername());
        user.setPhone(phone);
        user.setPhoneVerified(true);
        user.setProvider("LOCAL");
        user.assignRole(User.Role.USER);

        userRepository.save(user);
        return ResponseEntity.ok(Map.of("success", true, "message", "회원가입이 완료되었습니다."));
    }
}
