package com.krules.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

/**
 * 휴대폰 본인인증 코드 이력
 * - 투표 부정 방지를 위해 한 사용자당 1개의 검증된 전화번호를 요구
 */
@Entity
@Table(
    name = "phone_verification",
    indexes = {
        @Index(name = "idx_phone_verification_phone", columnList = "phone"),
        @Index(name = "idx_phone_verification_user_id", columnList = "user_id")
    }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PhoneVerification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 요청 사용자 (회원가입 플로우에서는 null 허용) */
    @Column(name = "user_id")
    private Long userId;

    @Column(name = "phone", nullable = false, length = 30)
    private String phone;

    @Column(name = "code", nullable = false, length = 10)
    private String code;

    /** 인증 완료 여부 */
    @Column(name = "verified", nullable = false)
    private Boolean verified = false;

    /** 회원가입 플로우용 검증 토큰 (verify 성공 시 발급) */
    @Column(name = "verify_token", length = 60)
    private String verifyToken;

    /** 코드 만료 시각 */
    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    @Column(name = "verified_at")
    private LocalDateTime verifiedAt;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (verified == null) verified = false;
    }
}
