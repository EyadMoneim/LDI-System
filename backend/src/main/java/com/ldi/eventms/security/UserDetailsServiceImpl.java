package com.ldi.eventms.security;

import com.ldi.eventms.user.model.User;
import com.ldi.eventms.user.repository.UserRepository;
import com.ldi.eventms.user.repository.RolePermissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Loads user details from the database for Spring Security authentication.
 * Maps our Role enum to Spring Security granted authorities.
 */
@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepository userRepository;
    private final RolePermissionRepository rolePermissionRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

        if (!user.isActive()) {
            throw new UsernameNotFoundException("User account is deactivated: " + username);
        }

        List<GrantedAuthority> authorities = new ArrayList<>();
        // Add the role itself (useful for hasRole checks if needed)
        authorities.add(new SimpleGrantedAuthority("ROLE_" + user.getRole()));
        
        // Add dynamic permissions
        rolePermissionRepository.findByRoleName(user.getRole())
            .forEach(rp -> {
                String p = rp.getPermissionName();
                authorities.add(new SimpleGrantedAuthority(p));
                
                // Map UI high-level permissions to the granular permissions expected by @PreAuthorize
                if (p.equals("MANAGE_PARTICIPANTS")) {
                    authorities.add(new SimpleGrantedAuthority("PARTICIPANT_READ"));
                    authorities.add(new SimpleGrantedAuthority("PARTICIPANT_WRITE"));
                }
                if (p.equals("MANAGE_ROOMS")) {
                    authorities.add(new SimpleGrantedAuthority("ROOM_READ"));
                    authorities.add(new SimpleGrantedAuthority("ROOM_WRITE"));
                }
                if (p.equals("MANAGE_EVENTS") || p.equals("MANAGE_ACTIVITIES")) {
                    authorities.add(new SimpleGrantedAuthority("EVENT_READ"));
                    authorities.add(new SimpleGrantedAuthority("EVENT_WRITE"));
                }
                if (p.equals("MANAGE_MEALS")) {
                    authorities.add(new SimpleGrantedAuthority("EVENT_READ"));
                    authorities.add(new SimpleGrantedAuthority("EVENT_WRITE"));
                    authorities.add(new SimpleGrantedAuthority("SCAN_READ"));
                    authorities.add(new SimpleGrantedAuthority("SCAN_WRITE"));
                }
                if (p.equals("MANAGE_USERS")) {
                    authorities.add(new SimpleGrantedAuthority("USER_READ"));
                    authorities.add(new SimpleGrantedAuthority("USER_WRITE"));
                }
                if (p.equals("SYSTEM_SETTINGS")) {
                    authorities.add(new SimpleGrantedAuthority("SYSTEM_SETTINGS_WRITE"));
                    authorities.add(new SimpleGrantedAuthority("ALL_ACCESS"));
                }
                if (p.equals("SCAN_WRITE")) {
                    authorities.add(new SimpleGrantedAuthority("SCAN_READ"));
                }
            });
        System.out.println("========== Authorities ==========");
        authorities.forEach(a -> System.out.println(a.getAuthority()));
        System.out.println("=================================");

        return new org.springframework.security.core.userdetails.User(
                user.getUsername(),
                user.getPasswordHash(),
                user.isActive(),
                true, // accountNonExpired
                true, // credentialsNonExpired
                true, // accountNonLocked
                authorities
        );
    }
}
