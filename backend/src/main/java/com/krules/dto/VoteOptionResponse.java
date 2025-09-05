package com.krules.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VoteOptionResponse {
    private Long id;
    private String optionText;
    private Integer voteCount;
    private Double percentage;
}
