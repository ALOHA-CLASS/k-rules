package com.krules.repository;

import com.krules.entity.VoteOption;
import com.krules.entity.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface VoteOptionRepository extends JpaRepository<VoteOption, Long> {
    
    List<VoteOption> findByVote(Vote vote);
    
    List<VoteOption> findByVoteId(Long voteId);
    
    @Modifying
    @Transactional
    void deleteByVote(Vote vote);

    @Modifying
    @Transactional
    @Query("delete from VoteOption vo where vo.vote = :vote and vo.id not in :keepIds")
    void deleteByVoteAndIdNotIn(@Param("vote") Vote vote, @Param("keepIds") List<Long> keepIds);
}
