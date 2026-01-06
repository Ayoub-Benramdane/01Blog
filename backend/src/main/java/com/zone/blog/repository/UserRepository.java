package com.zone.blog.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.zone.blog.model.User;


public  interface  UserRepository extends  JpaRepository<User, String> {
    boolean existsByUsername(String username);
    boolean existsByEmail(String username);
}

