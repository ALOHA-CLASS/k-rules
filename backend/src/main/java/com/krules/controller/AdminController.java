package com.krules.controller;

import com.krules.entity.User;
import com.krules.entity.Vote;
import com.krules.repository.UserRepository;
import com.krules.repository.VoteRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 관리자용 엔드포인트:
 *   - 사용자 목록/권한 변경/차단/삭제
 *   - 대시보드 통계
 */
@RestController
@RequestMapping("/admin")
@CrossOrigin(origins = "*", maxAge = 3600)
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "관리자", description = "관리자 전용 API")
public class AdminController {

    private final UserRepository userRepository;
    private final VoteRepository voteRepository;

    @GetMapping("/users")
    @Operation(summary = "전체 사용자 목록")
    public ResponseEntity<List<Map<String, Object>>> listUsers() {
        List<Map<String, Object>> list = userRepository.findAll().stream()
                .map(u -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", u.getId());
                    m.put("username", u.getUsername());
                    m.put("email", u.getEmail());
                    m.put("nickname", u.getNickname());
                    m.put("phone", u.getPhone());
                    m.put("phoneVerified", u.getPhoneVerified());
                    m.put("role", u.getRole().name());
                    m.put("provider", u.getProvider());
                    m.put("blocked", u.getBlocked());
                    m.put("createdAt", u.getCreatedAt());
                    return m;
                })
                .toList();
        return ResponseEntity.ok(list);
    }

    @PutMapping("/users/{id}/role")
    @Operation(summary = "사용자 권한 변경")
    public ResponseEntity<?> updateRole(@PathVariable("id") Long id, @RequestBody Map<String, String> body) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        String role = body.get("role");
        user.assignRole(User.Role.valueOf(role));
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PutMapping("/users/{id}/block")
    @Operation(summary = "사용자 차단/해제")
    public ResponseEntity<?> blockUser(@PathVariable("id") Long id, @RequestBody Map<String, Boolean> body) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        Boolean val = body.get("blocked");
        if (val == null) val = body.get("isBlocked");
        user.setBlocked(Boolean.TRUE.equals(val));
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/users/{id}")
    @Operation(summary = "사용자 삭제")
    public ResponseEntity<?> deleteUser(@PathVariable("id") Long id) {
        userRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @GetMapping("/stats")
    @Operation(summary = "대시보드 통계")
    public ResponseEntity<?> stats() {
        long totalUsers = userRepository.count();
        List<Vote> votes = voteRepository.findAll();
        long totalVotes = votes.size();
        long activeVotes = votes.stream().filter(v -> Boolean.TRUE.equals(v.getIsActive())).count();
        long endedVotes = totalVotes - activeVotes;
        Map<String, Object> m = new HashMap<>();
        m.put("totalUsers", totalUsers);
        m.put("totalVotes", totalVotes);
        m.put("activeVotes", activeVotes);
        m.put("endedVotes", endedVotes);
        return ResponseEntity.ok(m);
    }
}
