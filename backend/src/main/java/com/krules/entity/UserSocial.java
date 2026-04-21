package com.krules.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

/**
 * 사용자 소셜 계정 연동 정보
 * - 한 사용자(User) 가 여러 소셜 계정(provider + socialId) 을 연동할 수 있다.
 * - (provider, socialId) 는 글로벌 유니크하여 다른 사용자가 중복 연결할 수 없다.
 */
@Entity
@Table(
    name = "user_social",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_user_social_provider_social", columnNames = {"provider", "social_id"})
    },
    indexes = {
        @Index(name = "idx_user_social_user_id", columnList = "user_id")
    }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserSocial {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** google | naver | kakao */
    @Column(name = "provider", nullable = false, length = 20)
    private String provider;

    /** 소셜 서비스 내 고유 ID */
    @Column(name = "social_id", nullable = false, length = 255)
    private String socialId;

    @Column(name = "social_email", length = 255)
    private String socialEmail;

    @Column(name = "social_name", length = 100)
    private String socialName;

    @Column(name = "profile_image", length = 500)
    private String profileImage;

    @Column(name = "linked_at")
    private LocalDateTime linkedAt;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (linkedAt == null) linkedAt = now;
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
