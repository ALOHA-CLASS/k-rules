package com.krules.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequest {
    private String username;
    private String email;
    private String password;
    /** 인증 완료된 전화번호 */
    private String phone;
    /** 전화번호 인증 시 발급된 1회성 토큰 */
    private String phoneVerifyToken;
    /** 닉네임/이름 (선택) */
    private String nickname;
}
