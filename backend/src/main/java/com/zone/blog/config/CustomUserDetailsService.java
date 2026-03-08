package com.zone.blog.config;

import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.zone.blog.model.Status;
import com.zone.blog.model.User;
import com.zone.blog.repository.UserRepository;

import lombok.Data;
import lombok.RequiredArgsConstructor;

@Service
@Data
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String identifier) throws UsernameNotFoundException {
        User user = userRepository.findByUsernameOrEmail(identifier, identifier)
            .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        if (user.getStatus() != Status.ACTIVE) {
            throw new DisabledException("ACCOUNT_INACTIVE");
        }
        
        return new CustomUserDetails(user);
    }
}