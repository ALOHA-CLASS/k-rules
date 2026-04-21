package com.krules.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MeResponse {
    private Long id;
    private String username;
    private String email;
    private String nickname;
    private String phone;
    private Boolean phoneVerified;
    private String profileImage;
    private String provider;
    private String role;
    private LocalDateTime createdAt;
    private List<SocialAccountResponse> socialAccounts;

    /** 프론트 호환용 alias (socials) */
    @JsonProperty("socials")
    public List<SocialAccountResponse> getSocials() {
        return socialAccounts;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SocialAccountResponse {
        private Long id;
        private String provider;
        private String socialEmail;
        private String socialName;
        private String profileImage;
        private LocalDateTime linkedAt;
    }
}
