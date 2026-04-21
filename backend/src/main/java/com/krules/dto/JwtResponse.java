package com.krules.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private String username;
    private String email;
    private String role;
    private String nickname;
    private String name;

    public JwtResponse(String token, String username, String email, String role) {
        this.token = token;
        this.username = username;
        this.email = email;
        this.role = role;
    }

    public JwtResponse(String token, String username, String email, String role,
                       String nickname, String name) {
        this.token = token;
        this.username = username;
        this.email = email;
        this.role = role;
        this.nickname = nickname;
        this.name = name;
    }
}
