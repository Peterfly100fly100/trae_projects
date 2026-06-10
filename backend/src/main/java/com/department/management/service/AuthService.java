package com.department.management.service;

import com.department.management.dto.LoginRequest;
import com.department.management.dto.LoginResponse;
import com.department.management.dto.RegisterRequest;
import com.department.management.dto.UserResponse;
import com.department.management.entity.User;
import com.department.management.entity.UserStatus;
import com.department.management.repository.UserRepository;
import com.department.management.repository.UserStatusRepository;
import com.department.management.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 认证服务
 */
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final UserStatusRepository userStatusRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    @Transactional
    public UserResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("用户名已存在");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRealName(request.getRealName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setIsAdmin(0);
        user.setStatus(1);

        User savedUser = userRepository.save(user);

        UserStatus userStatus = new UserStatus();
        userStatus.setUserId(savedUser.getId());
        userStatus.setStatus("on_duty");
        userStatusRepository.save(userStatus);

        return convertToResponse(savedUser);
    }

    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("用户名或密码错误"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("用户名或密码错误");
        }

        if (user.getStatus() != 1) {
            throw new RuntimeException("账户已被禁用");
        }

        String token = tokenProvider.generateToken(user);

        return LoginResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .expiresIn(tokenProvider.getExpiresIn())
                .user(convertToResponse(user))
                .build();
    }

    private UserResponse convertToResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .realName(user.getRealName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .isAdmin(user.getIsAdmin())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .build();
    }
}