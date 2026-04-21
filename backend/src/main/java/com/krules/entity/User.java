package com.krules.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

/**
 * 사용자 (bereth DDL 구조 참조).
 *
 * - PK: {@code id} (Long, AUTO_INCREMENT)
 * - 논리 키: {@code uuid} (CHAR(36), bereth 에서는 별도 {@code id} 컬럼에 해당)
 * - 권한은 {@link UserAuth} 에 분리 저장. {@code role} 필드는 주 권한 캐시용(호환성).
 * - 기존 DB 호환을 위해 PK 컬럼명은 {@code id} 로 유지.
 */
@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** bereth 표준 UUID 논리 키 (DDL 의 {@code id CHAR(36)} 에 대응) */
    @Column(name = "uuid", length = 36, unique = true, updatable = false)
    private String uuid;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    /** 주 권한 (호환용). 실제 권한 목록은 {@link #userAuths} 참조 */
    @Enumerated(EnumType.STRING)
    @Column(name = "role")
    private Role role = Role.USER;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<UserAuth> userAuths = new ArrayList<>();

    // ============ DDL 기반 프로필 정보 ============

    /** 이름 (DDL: name) */
    @Column(name = "name", length = 100)
    private String name;

    @Column(name = "nickname", length = 100)
    private String nickname;

    /**
     * 전화번호 (DDL: tel).
     * 한 명이 여러 계정으로 투표하는 것을 방지하기 위한 본인인증 전화번호.
     */
    @Column(name = "tel", length = 30)
    private String phone;

    /** 전화번호 인증 완료 여부 (true 이어야 투표 참여 가능) */
    @Column(name = "phone_verified", nullable = false)
    private Boolean phoneVerified = false;

    @Column(name = "profile_image", length = 500)
    private String profileImage;

    /** 생년월일 (DDL: birth_date) */
    @Column(name = "birth_date")
    private LocalDate birthDate;

    /** 사용 여부 (DDL: enabled) */
    @Column(name = "enabled", nullable = false)
    private Boolean enabled = true;

    /** 비고 (DDL: note) */
    @Column(name = "note", columnDefinition = "TEXT")
    private String note;

    /** 최초 가입 경로 (LOCAL | kakao | naver | google) */
    @Column(name = "provider", length = 20)
    private String provider = "LOCAL";

    /** 관리자 차단 여부 */
    @Column(name = "blocked", nullable = false)
    private Boolean blocked = false;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
        if (uuid == null) uuid = UUID.randomUUID().toString();
        if (phoneVerified == null) phoneVerified = false;
        if (blocked == null) blocked = false;
        if (enabled == null) enabled = true;
        if (provider == null) provider = "LOCAL";
        if (role == null) role = Role.USER;
        if (name == null) name = nickname != null ? nickname : username;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    /* ================= 권한 헬퍼 ================= */

    /** 주 권한 변경 + user_auth 테이블 동기화 (단일 주 권한 모델) */
    public void assignRole(Role newRole) {
        this.role = newRole;
        if (userAuths == null) userAuths = new ArrayList<>();
        userAuths.clear();
        addAuth("ROLE_" + newRole.name());
    }

    /** 추가 권한 부여 (중복 시 무시). 주 권한(role)은 변경하지 않음. */
    public void addRole(Role extraRole) {
        if (userAuths == null) userAuths = new ArrayList<>();
        String target = "ROLE_" + extraRole.name();
        boolean exists = userAuths.stream().anyMatch(ua -> target.equals(ua.getAuth()));
        if (!exists) addAuth(target);
    }

    private void addAuth(String authName) {
        UserAuth ua = new UserAuth();
        ua.setUser(this);
        ua.setUsername(this.username);
        ua.setName(this.name != null ? this.name : (this.nickname != null ? this.nickname : this.username));
        ua.setAuth(authName);
        userAuths.add(ua);
    }

    /* ================= UserDetails 구현 ================= */

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        if (userAuths != null && !userAuths.isEmpty()) {
            return userAuths.stream()
                    .map(ua -> (GrantedAuthority) new SimpleGrantedAuthority(
                            ua.getAuth().startsWith("ROLE_") ? ua.getAuth() : "ROLE_" + ua.getAuth()))
                    .toList();
        }
        return List.of(new SimpleGrantedAuthority("ROLE_" + (role != null ? role.name() : "USER")));
    }

    @Override public boolean isAccountNonExpired()     { return true; }
    @Override public boolean isAccountNonLocked()      { return blocked == null || !blocked; }
    @Override public boolean isCredentialsNonExpired() { return true; }
    @Override public boolean isEnabled()               { return (enabled == null || enabled) && (blocked == null || !blocked); }

    public enum Role {
        USER, ADMIN
    }
}
