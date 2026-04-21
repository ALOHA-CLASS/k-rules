package com.krules.repository;

import com.krules.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    Optional<User> findByUsername(String username);
    
    Optional<User> findByEmail(String email);
    
    boolean existsByUsername(String username);
    
    boolean existsByEmail(String email);

    boolean existsByPhoneAndPhoneVerifiedTrue(String phone);

    Optional<User> findByPhoneAndPhoneVerifiedTrue(String phone);
}
