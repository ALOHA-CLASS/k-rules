package com.krules.service;

import com.krules.dto.*;
import com.krules.entity.*;
import com.krules.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class VoteService {

    @Autowired
    private VoteRepository voteRepository;

    @Autowired
    private VoteOptionRepository voteOptionRepository;

    @Autowired
    private UserVoteRepository userVoteRepository;

    @Autowired
    private UserRepository userRepository;

    public List<VoteResponse> getAllActiveVotes() {
        List<Vote> votes = voteRepository.findActiveVotesOrderByCreatedAtDesc();
        return votes.stream()
                .map(this::convertToVoteResponse)
                .collect(Collectors.toList());
    }

    public List<VoteResponse> getAllVotes() {
        List<Vote> votes = voteRepository.findAllOrderByCreatedAtDesc();
        return votes.stream()
                .map(this::convertToVoteResponse)
                .collect(Collectors.toList());
    }

    public VoteResponse getVoteById(Long id) {
        Vote vote = voteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vote not found"));
        return convertToVoteResponse(vote);
    }

    public VoteResponse getVoteByIdWithUserInfo(Long id, String username) {
        Vote vote = voteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vote not found"));
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return convertToVoteResponseWithUserInfo(vote, user);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public VoteResponse createVote(VoteCreateRequest request, String username) {
        User creator = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Vote vote = new Vote();
        vote.setTitle(request.getTitle());
        vote.setDescription(request.getDescription());
        vote.setCreatedBy(creator);
        vote.setStartDate(request.getStartDate() != null ? request.getStartDate() : LocalDateTime.now());
        vote.setEndDate(request.getEndDate());
        vote.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);
        vote.setAllowMultiple(Boolean.TRUE.equals(request.getAllowMultiple()));

        Vote savedVote = voteRepository.save(vote);

        // Create vote options
        for (String optionText : request.getOptions()) {
            VoteOption voteOption = new VoteOption();
            voteOption.setVote(savedVote);
            voteOption.setOptionText(optionText);
            voteOption.setVoteCount(0);
            voteOptionRepository.save(voteOption);
        }

        return convertToVoteResponse(savedVote);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public VoteResponse updateVote(Long id, VoteCreateRequest request) {
        Vote vote = voteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vote not found"));

        // 기본 정보 업데이트 (null 값은 기존 값 유지)
        if (request.getTitle() != null)       vote.setTitle(request.getTitle());
        if (request.getDescription() != null) vote.setDescription(request.getDescription());
        if (request.getStartDate() != null)   vote.setStartDate(request.getStartDate());
        if (request.getEndDate() != null || request.getEndDate() == null) {
            vote.setEndDate(request.getEndDate()); // null 로 설정 허용
        }
        if (request.getIsActive() != null)       vote.setIsActive(request.getIsActive());
        if (request.getAllowMultiple() != null)  vote.setAllowMultiple(request.getAllowMultiple());

        // ---- 옵션 업데이트 전략 (user_votes 무결성 유지) ----
        // 1) 기존 옵션을 최대한 재사용하여 옵션 순서대로 텍스트만 업데이트
        // 2) 새 옵션이 추가되면 insert
        // 3) 남는 기존 옵션은 삭제 시도. 해당 옵션을 참조하는 user_votes 가 있으면 그 옵션은 보존.
        List<String> newOptions = request.getOptions() != null ? request.getOptions() : List.of();
        List<VoteOption> existing = voteOptionRepository.findByVote(vote);

        int reuseCount = Math.min(existing.size(), newOptions.size());
        for (int i = 0; i < reuseCount; i++) {
            VoteOption opt = existing.get(i);
            opt.setOptionText(newOptions.get(i));
            voteOptionRepository.save(opt);
        }
        // 새 옵션 추가
        for (int i = reuseCount; i < newOptions.size(); i++) {
            VoteOption opt = new VoteOption();
            opt.setVote(vote);
            opt.setOptionText(newOptions.get(i));
            opt.setVoteCount(0);
            voteOptionRepository.save(opt);
        }
        // 남는 기존 옵션 제거 시도 (user_votes 가 있으면 유지 - 히스토리 보존)
        for (int i = reuseCount; i < existing.size(); i++) {
            VoteOption opt = existing.get(i);
            List<UserVote> linked = userVoteRepository.findByVoteOption(opt);
            if (linked == null || linked.isEmpty()) {
                voteOptionRepository.delete(opt);
            } else {
                // 히스토리가 있는 옵션은 비활성 텍스트로 마킹하여 보존
                opt.setOptionText("(삭제됨) " + opt.getOptionText());
                voteOptionRepository.save(opt);
            }
        }

        Vote savedVote = voteRepository.save(vote);
        return convertToVoteResponse(savedVote);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public void deleteVote(Long id) {
        Vote vote = voteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vote not found"));
        // FK 순서대로 선삭제
        userVoteRepository.deleteByVote(vote);
        voteOptionRepository.deleteByVote(vote);
        voteRepository.delete(vote);
    }

    @Transactional
    public VoteResponse participateInVote(Long voteId, VoteRequest request, String username) {
        Vote vote = voteRepository.findById(voteId)
                .orElseThrow(() -> new RuntimeException("Vote not found"));

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 전화번호 본인인증 필수 (부정 투표 방지)
        if (!Boolean.TRUE.equals(user.getPhoneVerified())) {
            throw new RuntimeException("투표에 참여하려면 먼저 마이페이지에서 전화번호 본인인증을 완료해주세요.");
        }

        VoteOption voteOption = voteOptionRepository.findById(request.getVoteOptionId())
                .orElseThrow(() -> new RuntimeException("Vote option not found"));

        // Check if user already voted
        if (userVoteRepository.existsByUserAndVote(user, vote)) {
            throw new RuntimeException("이미 참여한 투표입니다. 다시 투표하기 버튼을 이용해주세요.");
        }

        // Check if vote is active
        if (!vote.getIsActive()) {
            throw new RuntimeException("Vote is not active");
        }

        // Check if vote has ended
        if (vote.getEndDate() != null && LocalDateTime.now().isAfter(vote.getEndDate())) {
            throw new RuntimeException("Vote has ended");
        }

        // Create user vote record
        UserVote userVote = new UserVote();
        userVote.setUser(user);
        userVote.setVote(vote);
        userVote.setVoteOption(voteOption);
        userVoteRepository.save(userVote);

        // Update vote count
        voteOption.setVoteCount(voteOption.getVoteCount() + 1);
        voteOptionRepository.save(voteOption);

        return convertToVoteResponseWithUserInfo(vote, user);
    }

    /**
     * 재투표 - 기존 선택을 새 선택으로 교체.
     * 같은 옵션을 다시 선택한 경우 변경 없이 현재 상태 반환.
     */
    @Transactional
    public VoteResponse changeVote(Long voteId, VoteRequest request, String username) {
        Vote vote = voteRepository.findById(voteId)
                .orElseThrow(() -> new RuntimeException("Vote not found"));

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!Boolean.TRUE.equals(user.getPhoneVerified())) {
            throw new RuntimeException("투표에 참여하려면 먼저 마이페이지에서 전화번호 본인인증을 완료해주세요.");
        }

        if (!vote.getIsActive()) {
            throw new RuntimeException("Vote is not active");
        }
        if (vote.getEndDate() != null && LocalDateTime.now().isAfter(vote.getEndDate())) {
            throw new RuntimeException("Vote has ended");
        }

        VoteOption newOption = voteOptionRepository.findById(request.getVoteOptionId())
                .orElseThrow(() -> new RuntimeException("Vote option not found"));

        UserVote existing = userVoteRepository.findByUserAndVote(user, vote).orElse(null);
        if (existing == null) {
            // 기존 기록이 없으면 일반 참여와 동일하게 처리
            return participateInVote(voteId, request, username);
        }

        VoteOption oldOption = existing.getVoteOption();
        if (oldOption.getId().equals(newOption.getId())) {
            // 동일 옵션이면 아무 변경 없음
            return convertToVoteResponseWithUserInfo(vote, user);
        }

        // 기존 옵션 카운트 감소
        oldOption.setVoteCount(Math.max(0, oldOption.getVoteCount() - 1));
        voteOptionRepository.save(oldOption);

        // 새 옵션 카운트 증가 & 기록 업데이트
        newOption.setVoteCount(newOption.getVoteCount() + 1);
        voteOptionRepository.save(newOption);

        existing.setVoteOption(newOption);
        existing.setVotedAt(LocalDateTime.now());
        userVoteRepository.save(existing);

        return convertToVoteResponseWithUserInfo(vote, user);
    }

    /**
     * 사용자의 투표 내역 조회
     * 사용자가 선택한 옵션 정보도 함께 반환
     * @param username
     * @return
     */
    public List<VoteResponse> getUserVoteHistory(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<UserVote> userVotes = userVoteRepository.findByUserIdOrderByVotedAtDesc(user.getId());
        return userVotes.stream()
                .map(userVote -> convertToVoteResponseWithUserInfo(userVote.getVote(), user))
                .collect(Collectors.toList());
    }

    private VoteResponse convertToVoteResponse(Vote vote) {
        VoteResponse response = new VoteResponse();
        response.setId(vote.getId());
        response.setTitle(vote.getTitle());
        response.setDescription(vote.getDescription());
        response.setCreatedBy(vote.getCreatedBy().getUsername());
        response.setStartDate(vote.getStartDate());
        response.setEndDate(vote.getEndDate());
        response.setIsActive(vote.getIsActive());
        response.setAllowMultiple(Boolean.TRUE.equals(vote.getAllowMultiple()));
        response.setCreatedAt(vote.getCreatedAt());

        List<VoteOption> options = voteOptionRepository.findByVote(vote);
        long totalVotes = options.stream().mapToLong(VoteOption::getVoteCount).sum();

        List<VoteOptionResponse> optionResponses = options.stream()
                .map(option -> {
                    VoteOptionResponse optionResponse = new VoteOptionResponse();
                    optionResponse.setId(option.getId());
                    optionResponse.setOptionText(option.getOptionText());
                    optionResponse.setVoteCount(option.getVoteCount());
                    optionResponse.setPercentage(totalVotes > 0 ? 
                        (option.getVoteCount() * 100.0 / totalVotes) : 0.0);
                    return optionResponse;
                })
                .collect(Collectors.toList());

        response.setOptions(optionResponses);
        response.setTotalVotes(totalVotes);
        response.setHasUserVoted(false);

        return response;
    }

    private VoteResponse convertToVoteResponseWithUserInfo(Vote vote, User user) {
        VoteResponse response = convertToVoteResponse(vote);
        boolean hasUserVoted = userVoteRepository.existsByUserAndVote(user, vote);
        response.setHasUserVoted(hasUserVoted);
        
        // 사용자가 투표했다면 선택한 옵션 ID와 투표 일시를 설정
        if (hasUserVoted) {
            userVoteRepository.findByUserAndVote(user, vote)
                .ifPresent(userVote -> {
                    response.setUserSelectedOptionId(userVote.getVoteOption().getId());
                    response.setUserVotedAt(userVote.getVotedAt());
                });
        }
        
        return response;
    }
}
