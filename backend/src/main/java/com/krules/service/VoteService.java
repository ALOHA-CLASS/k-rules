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
        vote.setIsActive(true);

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

        // Update vote basic info
        vote.setTitle(request.getTitle());
        vote.setDescription(request.getDescription());
        vote.setStartDate(request.getStartDate());
        vote.setEndDate(request.getEndDate());

        Vote savedVote = voteRepository.save(vote);

        // For simplicity, we'll delete all existing options and create new ones
        // In production, you might want to preserve existing votes
        voteOptionRepository.deleteByVote(savedVote);

        // Create new options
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
    public void deleteVote(Long id) {
        Vote vote = voteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vote not found"));
        voteRepository.delete(vote);
    }

    @Transactional
    public VoteResponse participateInVote(Long voteId, VoteRequest request, String username) {
        Vote vote = voteRepository.findById(voteId)
                .orElseThrow(() -> new RuntimeException("Vote not found"));

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        VoteOption voteOption = voteOptionRepository.findById(request.getVoteOptionId())
                .orElseThrow(() -> new RuntimeException("Vote option not found"));

        // Check if user already voted
        if (userVoteRepository.existsByUserAndVote(user, vote)) {
            throw new RuntimeException("User already participated in this vote");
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
