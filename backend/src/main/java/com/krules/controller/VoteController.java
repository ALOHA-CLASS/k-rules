package com.krules.controller;

import com.krules.dto.*;
import com.krules.service.VoteService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/votes")
@CrossOrigin(origins = "*", maxAge = 3600)
@Tag(name = "투표", description = "사용자 투표 관련 API")
public class VoteController {

    @Autowired
    private VoteService voteService;

    // Public endpoints
    @GetMapping("/public")
    @Operation(summary = "활성 투표 목록 조회", description = "현재 진행 중인 모든 투표를 조회합니다.")
    @ApiResponse(responseCode = "200", description = "활성 투표 목록 조회 성공")
    public ResponseEntity<List<VoteResponse>> getAllActiveVotes() {
        List<VoteResponse> votes = voteService.getAllActiveVotes();
        return ResponseEntity.ok(votes);
    }

    @GetMapping("/public/{id}")
    @Operation(summary = "투표 상세 조회", description = "특정 투표의 상세 정보를 조회합니다.")
    @ApiResponse(responseCode = "200", description = "투표 상세 조회 성공")
    public ResponseEntity<VoteResponse> getVoteById(@PathVariable("id") Long id) {
        VoteResponse vote = voteService.getVoteById(id);
        return ResponseEntity.ok(vote);
    }

    // User endpoints (requires authentication)
    @GetMapping("/{id}")
    @Operation(summary = "투표 상세 조회 (사용자 정보 포함)", description = "특정 투표의 상세 정보를 사용자 정보와 함께 조회합니다.")
    @ApiResponse(responseCode = "200", description = "투표 상세 조회 (사용자 정보 포함) 성공")
    public ResponseEntity<VoteResponse> getVoteWithUserInfo(@PathVariable("id") Long id, Authentication authentication) {
        VoteResponse vote = voteService.getVoteByIdWithUserInfo(id, authentication.getName());
        return ResponseEntity.ok(vote);
    }

    @PostMapping("/{id}/participate")
    @Operation(summary = "투표 참여", description = "특정 투표에 참여합니다.")
    @ApiResponse(responseCode = "200", description = "투표 참여 성공")
    public ResponseEntity<VoteResponse> participateInVote(
            @PathVariable("id") Long id,
            @RequestBody VoteRequest request,
            Authentication authentication) {
        VoteResponse vote = voteService.participateInVote(id, request, authentication.getName());
        return ResponseEntity.ok(vote);
    }

    @PutMapping("/{id}/participate")
    @Operation(summary = "재투표", description = "기존 투표 선택을 새 옵션으로 변경합니다.")
    @ApiResponse(responseCode = "200", description = "재투표 성공")
    public ResponseEntity<VoteResponse> changeVote(
            @PathVariable("id") Long id,
            @RequestBody VoteRequest request,
            Authentication authentication) {
        VoteResponse vote = voteService.changeVote(id, request, authentication.getName());
        return ResponseEntity.ok(vote);
    }

    @GetMapping("/my-votes")
    @Operation(summary = "사용자 투표 내역 조회", description = "현재 로그인한 사용자의 투표 내역을 조회합니다.")
    @ApiResponse(responseCode = "200", description = "사용자 투표 내역 조회 성공")
    public ResponseEntity<List<VoteResponse>> getUserVoteHistory(Authentication authentication) {
        List<VoteResponse> votes = voteService.getUserVoteHistory(authentication.getName());
        return ResponseEntity.ok(votes);
    }

    // Admin endpoints
    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "모든 투표 목록 조회 (관리자 전용)", description = "모든 투표를 조회합니다. 관리자 권한이 필요합니다.")
    @ApiResponse(responseCode = "200", description = "모든 투표 목록 조회 성공")
    public ResponseEntity<List<VoteResponse>> getAllVotes() {
        List<VoteResponse> votes = voteService.getAllVotes();
        return ResponseEntity.ok(votes);
    }

    @PostMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "투표 생성", description = "새로운 투표를 생성합니다.")
    @ApiResponse(responseCode = "200", description = "투표 생성 성공")
    public ResponseEntity<VoteResponse> createVote(
            @RequestBody VoteCreateRequest request,
            Authentication authentication) {
        VoteResponse vote = voteService.createVote(request, authentication.getName());
        return ResponseEntity.ok(vote);
    }

    @PutMapping("/admin/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "투표 수정", description = "기존 투표를 수정합니다.")
    @ApiResponse(responseCode = "200", description = "투표 수정 성공")
    public ResponseEntity<VoteResponse> updateVote(
            @PathVariable("id") Long id,
            @RequestBody VoteCreateRequest request) {
        VoteResponse vote = voteService.updateVote(id, request);
        return ResponseEntity.ok(vote);
    }

    @DeleteMapping("/admin/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "투표 삭제", description = "기존 투표를 삭제합니다.")
    @ApiResponse(responseCode = "200", description = "투표 삭제 성공")
    public ResponseEntity<?> deleteVote(@PathVariable("id") Long id) {
        voteService.deleteVote(id);
        return ResponseEntity.ok("Vote deleted successfully");
    }
}
