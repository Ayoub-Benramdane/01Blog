package com.zone.blog.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.zone.blog.model.Role;
import com.zone.blog.model.Status;
import com.zone.blog.model.User;

public interface UserRepository extends JpaRepository<User, UUID> {
    boolean existsByUsername(String username);

    boolean existsByEmail(String username);

    User getUserById(UUID id);

    User getUserByUsername(String username);

    Optional<User> findByUsernameOrEmail(String Username, String Email);

    User findUserById(UUID id);

    User findUserByRole(Role role);

    long countByRole(Role role);

    long countByRoleAndCreatedAtGreaterThanEqualAndStatusNot(Role role, LocalDateTime createdAt, Status status);

    long countByRoleAndStatus(Role role, Status status);

    List<User> findByRoleOrderByCreatedAtDesc(Role role);

    List<User> findByUsernameContainingIgnoreCase(String username);
}
