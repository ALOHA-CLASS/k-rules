package com.krules.repository;

import com.krules.entity.UserSocial;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserSocialRepository extends JpaRepository<UserSocial, Long> {

    Optional<UserSocial> findByProviderAndSocialId(String provider, String socialId);

    List<UserSocial> findByUser_Id(Long userId);

    Optional<UserSocial> findByUser_IdAndProvider(Long userId, String provider);

    void deleteByUser_IdAndProvider(Long userId, String provider);

    long countByUser_Id(Long userId);
}
