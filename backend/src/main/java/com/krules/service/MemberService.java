package com.krules.service;

import com.krules.dto.MeResponse;
import com.krules.dto.UpdateProfileRequest;
import com.krules.entity.User;
import com.krules.entity.UserSocial;
import com.krules.repository.UserRepository;
import com.krules.repository.UserSocialRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MemberService {

    private final UserRepository userRepository;
    private final UserSocialRepository userSocialRepository;

    @Transactional(readOnly = true)
    public MeResponse getMe(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<UserSocial> socials = userSocialRepository.findByUser_Id(user.getId());

        List<MeResponse.SocialAccountResponse> socialDtos = socials.stream()
                .map(s -> MeResponse.SocialAccountResponse.builder()
                        .id(s.getId())
                        .provider(s.getProvider())
                        .socialEmail(s.getSocialEmail())
                        .socialName(s.getSocialName())
                        .profileImage(s.getProfileImage())
                        .linkedAt(s.getLinkedAt())
                        .build())
                .toList();

        return new MeResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getNickname(),
                user.getPhone(),
                user.getPhoneVerified(),
                user.getProfileImage(),
                user.getProvider(),
                user.getRole().name(),
                user.getCreatedAt(),
                socialDtos
        );
    }

    @Transactional
    public MeResponse updateProfile(String username, UpdateProfileRequest req) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (req.getNickname() != null) user.setNickname(req.getNickname());
        if (req.getProfileImage() != null) user.setProfileImage(req.getProfileImage());
        if (req.getEmail() != null && !req.getEmail().isBlank() && !req.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(req.getEmail())) {
                throw new IllegalArgumentException("이미 사용 중인 이메일입니다.");
            }
            user.setEmail(req.getEmail());
        }
        userRepository.save(user);
        return getMe(username);
    }

    /**
     * 소셜 계정 해제.
     * - 최초 가입 경로가 소셜(provider != LOCAL) 이면 최소 1개 소셜은 남아 있어야 한다
     *   (비밀번호 없는 계정이 로그인 수단을 모두 잃지 않도록).
     */
    @Transactional
    public void unlinkSocial(String username, String provider) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        UserSocial social = userSocialRepository.findByUser_IdAndProvider(user.getId(), provider)
                .orElseThrow(() -> new IllegalArgumentException("연동된 " + provider + " 계정이 없습니다."));

        long socialCount = userSocialRepository.countByUser_Id(user.getId());
        boolean isSocialSignup = !"LOCAL".equalsIgnoreCase(user.getProvider());
        if (isSocialSignup && socialCount <= 1) {
            throw new IllegalStateException(
                    "소셜로 가입한 계정의 마지막 연동은 해제할 수 없습니다. 먼저 다른 로그인 수단을 추가해 주세요.");
        }

        userSocialRepository.delete(social);
    }
}
