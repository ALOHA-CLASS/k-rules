package com.krules.repository;

import com.krules.entity.UserAuth;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserAuthRepository extends JpaRepository<UserAuth, Long> {

    List<UserAuth> findByUser_Id(Long userId);

    Optional<UserAuth> findByUser_IdAndAuth(Long userId, String auth);

    boolean existsByUser_IdAndAuth(Long userId, String auth);

    void deleteByUser_Id(Long userId);
}
