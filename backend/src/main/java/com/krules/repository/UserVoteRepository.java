package com.krules.repository;

import com.krules.entity.UserVote;
import com.krules.entity.User;
import com.krules.entity.Vote;
import com.krules.entity.VoteOption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserVoteRepository extends JpaRepository<UserVote, Long> {
    
    Optional<UserVote> findByUserAndVote(User user, Vote vote);
    
    List<UserVote> findByUser(User user);
    
    List<UserVote> findByVote(Vote vote);
    
    List<UserVote> findByVoteOption(VoteOption voteOption);
    
    boolean existsByUserAndVote(User user, Vote vote);
    
    @Query("SELECT uv FROM UserVote uv WHERE uv.user.id = :userId ORDER BY uv.votedAt DESC")
    List<UserVote> findByUserIdOrderByVotedAtDesc(@Param("userId") Long userId);
    
    @Query("SELECT COUNT(uv) FROM UserVote uv WHERE uv.vote.id = :voteId")
    long countByVoteId(@Param("voteId") Long voteId);

    @Modifying
    @Transactional
    void deleteByVote(Vote vote);
}
