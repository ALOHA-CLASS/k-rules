package com.krules.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * 사용자 권한 (bereth DDL의 {@code user_auth} 구조 참조).
 * - 한 사용자는 여러 권한(AUTH)을 가질 수 있다.
 * - (user_id, auth) 쌍이 유니크.
 * - 기존 DB 호환을 위해 FK 컬럼명은 {@code user_id} 유지.
 */
@Entity
@Table(
    name = "user_auth",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_user_auth_user_auth", columnNames = {"user_id", "auth"})
    },
    indexes = {
        @Index(name = "idx_user_auth_user_id", columnList = "user_id")
    }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserAuth {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** UUID (bereth 표준 논리 키) */
    @Column(name = "uuid", length = 36, unique = true, updatable = false)
    private String uuid;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** users.username 중복 저장 (bereth DDL 기준) */
    @Column(name = "username", nullable = false, length = 100)
    private String username;

    /** 권한명: ROLE_USER | ROLE_ADMIN */
    @Column(name = "auth", nullable = false, length = 100)
    private String auth;

    /** 사용자 이름 */
    @Column(name = "name", length = 100)
    private String name;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        if (uuid == null) uuid = UUID.randomUUID().toString();
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
