package com.krules.repository;

import com.krules.entity.Vote;
import com.krules.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VoteRepository extends JpaRepository<Vote, Long> {
    
    List<Vote> findByIsActiveTrue();
    
    List<Vote> findByCreatedBy(User createdBy);
    
    @Query("SELECT v FROM Vote v WHERE v.isActive = true ORDER BY v.createdAt DESC")
    List<Vote> findActiveVotesOrderByCreatedAtDesc();
    
    @Query("SELECT v FROM Vote v ORDER BY v.createdAt DESC")
    List<Vote> findAllOrderByCreatedAtDesc();
}
