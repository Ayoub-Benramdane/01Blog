package com.zone.blog.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.zone.blog.model.User;

public interface UserRepository extends JpaRepository<User, UUID> {
    boolean existsByUsername(String username);

    boolean existsByEmail(String username);

    User getUserById(UUID id);

    User getUserByUsername(String username);

    Optional<User> findByUsernameOrEmail(String Username, String Email);

    User findUserById(UUID id);
}