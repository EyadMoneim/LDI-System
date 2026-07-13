package com.ldi.eventms.user.service;

import com.ldi.eventms.exception.DuplicateResourceException;
import com.ldi.eventms.exception.ResourceNotFoundException;
import com.ldi.eventms.user.dto.CreateUserRequest;
import com.ldi.eventms.user.dto.UpdateUserRequest;
import com.ldi.eventms.user.dto.UserDTO;
import com.ldi.eventms.user.mapper.UserMapper;
import com.ldi.eventms.user.model.Role;
import com.ldi.eventms.user.model.User;
import com.ldi.eventms.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserService {

    private static final Logger log = LoggerFactory.getLogger(UserService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public List<UserDTO> getAllUsers() {
        return userRepository.findAll().stream()
                .map(UserMapper::toDTO)
                .collect(Collectors.toList());
    }

    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User", "id", id));

        return UserMapper.toDTO(user);
    }

    public UserDTO getUserByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User", "username", username));

        return UserMapper.toDTO(user);
    }

    public Page<UserDTO> searchUsers(String query, Pageable pageable) {
        return userRepository.search(query, pageable)
                .map(UserMapper::toDTO);
    }

    public List<UserDTO> getUsersByRole(String role) {
        return userRepository.findByRole(role).stream()
                .map(UserMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public UserDTO createUser(CreateUserRequest request) {

        if (userRepository.existsByUsername(request.getUsername())) {
            throw new DuplicateResourceException("User", "username", request.getUsername());
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("User", "email", request.getEmail());
        }

        User user = User.builder()
                .username(request.getUsername())
                .fullName(request.getFullName())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole() != null ? request.getRole() : Role.OC)
                .active(true)
                .build();

        // First user becomes DEVELOPER
        if (userRepository.countByRole(Role.DEVELOPER) == 0) {
            user.setRole(Role.DEVELOPER);
            user.setActive(true); // Auto-activate first user
        }

        User saved = userRepository.save(user);

        log.info("Created user: {} with role: {}", saved.getUsername(), saved.getRole());

        return UserMapper.toDTO(saved);
    }

    @Transactional
    public UserDTO updateUser(Long id, UpdateUserRequest request) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User", "id", id));

        if (request.getUsername() != null && !request.getUsername().trim().isEmpty()) {
            if (!user.getUsername().equals(request.getUsername())
                    && userRepository.existsByUsername(request.getUsername())) {
                throw new DuplicateResourceException("User", "username", request.getUsername());
            }
            user.setUsername(request.getUsername().trim());
        }

        if (request.getFullName() != null) {
            user.setFullName(request.getFullName());
        }

        if (request.getEmail() != null) {

            if (!user.getEmail().equals(request.getEmail())
                    && userRepository.existsByEmail(request.getEmail())) {

                throw new DuplicateResourceException("User", "email", request.getEmail());
            }

            user.setEmail(request.getEmail());
        }

        if (request.getPassword() != null) {
            user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        }

        if (request.getRole() != null) {
            user.setRole(request.getRole());
        }

        if (request.getActive() != null) {
            user.setActive(request.getActive());
        }

        User saved = userRepository.save(user);

        log.info("Updated user: {}", saved.getUsername());

        return UserMapper.toDTO(saved);
    }

    @Transactional
    public void deleteUser(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User", "id", id));

        user.softDelete();
        user.setActive(false);

        userRepository.save(user);

        log.info("Soft-deleted user: {}", user.getUsername());
    }

    public long countActiveUsers() {
        return userRepository.countByActiveTrue();
    }

    public long countByRole(String role) {
        return userRepository.countByRole(role);
    }
}