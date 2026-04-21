package com.krules.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PhoneVerifyConfirmRequest {
    private String phone;
    private String code;
}
