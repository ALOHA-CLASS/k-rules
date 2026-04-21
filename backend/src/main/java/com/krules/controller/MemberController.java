package com.krules.controller;

import com.krules.dto.*;
import com.krules.entity.User;
import com.krules.repository.UserRepository;
import com.krules.security.oauth2.CustomOAuth2UserService;
import com.krules.service.MemberService;
import com.krules.service.PhoneVerificationService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/me")
@CrossOrigin(origins = "*", maxAge = 3600)
@RequiredArgsConstructor
@Tag(name = "마이페이지", description = "내 정보/전화인증/소셜 연동")
public class MemberController {

    private final MemberService memberService;
    private final PhoneVerificationService phoneVerificationService;
    private final UserRepository userRepository;

    @GetMapping
    @Operation(summary = "내 정보 조회")
    public ResponseEntity<MeResponse> me(Authentication authentication) {
        return ResponseEntity.ok(memberService.getMe(authentication.getName()));
    }

    @PutMapping("/profile")
    @Operation(summary = "프로필 수정")
    public ResponseEntity<MeResponse> updateProfile(@RequestBody UpdateProfileRequest req,
                                                    Authentication authentication) {
        return ResponseEntity.ok(memberService.updateProfile(authentication.getName(), req));
    }

    /* ================= 전화번호 본인인증 ================= */

    @PostMapping("/phone/request")
    @Operation(summary = "전화번호 인증 코드 발송")
    public ResponseEntity<?> requestPhoneCode(@RequestBody PhoneVerifyRequest req,
                                              Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        phoneVerificationService.requestCode(user.getId(), req.getPhone());
        return ResponseEntity.ok(Map.of("success", true, "message", "인증번호를 발송했습니다."));
    }

    @PostMapping("/phone/verify")
    @Operation(summary = "전화번호 인증 코드 확인")
    public ResponseEntity<?> verifyPhoneCode(@RequestBody PhoneVerifyConfirmRequest req,
                                             Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        phoneVerificationService.verifyCode(user.getId(), req.getPhone(), req.getCode());
        return ResponseEntity.ok(Map.of("success", true, "message", "본인인증이 완료되었습니다."));
    }

    /* ================= 소셜 계정 연동 ================= */

    /**
     * 마이페이지에서 현재 로그인 사용자의 세션에 "링크 모드" 플래그를 저장한다.
     * 프론트는 이 API 호출 성공 후 window.location 으로 /oauth2/authorization/{provider} 로 이동한다.
     * JSESSIONID 쿠키를 공유하려면 fetch 시 credentials:'include' 필수.
     */
    @PostMapping("/social/link-init/{provider}")
    @Operation(summary = "소셜 연동 초기화 (세션에 링크 대상 사용자 기록)")
    public ResponseEntity<?> linkInit(@PathVariable("provider") String provider,
                                      Authentication authentication,
                                      HttpServletRequest request) {
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        HttpSession session = request.getSession(true);
        session.setAttribute(CustomOAuth2UserService.SESSION_LINK_USER_ID, user.getId());
        return ResponseEntity.ok(Map.of(
                "success", true,
                "provider", provider,
                "redirectUri", "/api/oauth2/authorization/" + provider));
    }

    @DeleteMapping("/social/{provider}")
    @Operation(summary = "소셜 계정 연동 해제")
    public ResponseEntity<?> unlinkSocial(@PathVariable("provider") String provider,
                                          Authentication authentication) {
        memberService.unlinkSocial(authentication.getName(), provider);
        return ResponseEntity.ok(Map.of("success", true, "message", provider + " 연동이 해제되었습니다."));
    }
}
