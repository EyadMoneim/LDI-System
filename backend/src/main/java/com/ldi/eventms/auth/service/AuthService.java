package com.ldi.eventms.auth.service;

import com.ldi.eventms.auth.dto.LoginRequest;
import com.ldi.eventms.auth.dto.LoginResponse;
import com.ldi.eventms.security.JwtTokenProvider;
import com.ldi.eventms.user.dto.UserDTO;
import com.ldi.eventms.user.mapper.UserMapper;
import com.ldi.eventms.user.model.User;
import com.ldi.eventms.user.repository.UserRepository;
import com.ldi.eventms.user.repository.RolePermissionRepository;
import com.ldi.eventms.user.model.RolePermission;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository userRepository;
    private final RolePermissionRepository rolePermissionRepository;

    @Value("${app.jwt.expiration-ms}")
    private long expirationMs;

    @Transactional
    public LoginResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(),
                        request.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        String accessToken = jwtTokenProvider.generateToken(authentication);
        String refreshToken = jwtTokenProvider.generateRefreshToken(request.getUsername());

        // Update last login timestamp
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        UserDTO userDTO = UserMapper.toDTO(user);
        
        List<String> permissions = rolePermissionRepository.findByRoleName(user.getRole())
                .stream()
                .map(RolePermission::getPermissionName)
                .toList();
        userDTO.setPermissions(permissions);

        log.info("User logged in: {} (role: {})", user.getUsername(), user.getRole());

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(expirationMs / 1000)
                .user(userDTO)
                .build();
    }

    public UserDTO getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        UserDTO userDTO = UserMapper.toDTO(user);
        
        List<String> permissions = rolePermissionRepository.findByRoleName(user.getRole())
                .stream()
                .map(RolePermission::getPermissionName)
                .toList();
        userDTO.setPermissions(permissions);
        
        return userDTO;
    }

    @Transactional
    public LoginResponse refreshToken(String refreshToken) {
        if (!jwtTokenProvider.validateToken(refreshToken)) {
            throw new IllegalArgumentException("Invalid or expired refresh token");
        }

        if (!jwtTokenProvider.isRefreshToken(refreshToken)) {
            throw new IllegalArgumentException("Token provided is not a refresh token");
        }

        String username = jwtTokenProvider.getUsernameFromToken(refreshToken);
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found for this token"));

        if (!user.isActive()) {
            throw new IllegalArgumentException("User account is disabled");
        }

        String newAccessToken = jwtTokenProvider.generateToken(username);
        // We can either reuse the same refresh token until it expires, or generate a new one. 
        // For standard security practice, generating a new one (refresh token rotation) is better.
        String newRefreshToken = jwtTokenProvider.generateRefreshToken(username);

        UserDTO userDTO = UserMapper.toDTO(user);
        List<String> permissions = rolePermissionRepository.findByRoleName(user.getRole())
                .stream()
                .map(RolePermission::getPermissionName)
                .toList();
        userDTO.setPermissions(permissions);

        return LoginResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRefreshToken)
                .tokenType("Bearer")
                .expiresIn(expirationMs / 1000)
                .user(userDTO)
                .build();
    }
}
