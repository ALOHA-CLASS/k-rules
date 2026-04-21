package com.krules.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VoteResponse {
    private Long id;
    private String title;
    private String description;
    private String createdBy;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private Boolean isActive;
    private Boolean allowMultiple;
    private LocalDateTime createdAt;
    private List<VoteOptionResponse> options;
    private Long totalVotes;
    private Boolean hasUserVoted;
    private Long userSelectedOptionId; // 사용자가 선택한 옵션 ID
    private LocalDateTime userVotedAt; // 사용자가 투표한 일시
}
