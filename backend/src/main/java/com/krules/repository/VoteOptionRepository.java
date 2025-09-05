package com.krules.repository;

import com.krules.entity.VoteOption;
import com.krules.entity.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VoteOptionRepository extends JpaRepository<VoteOption, Long> {
    
    List<VoteOption> findByVote(Vote vote);
    
    List<VoteOption> findByVoteId(Long voteId);
    
    void deleteByVote(Vote vote);
}
