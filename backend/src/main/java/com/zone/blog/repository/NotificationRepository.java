package com.zone.blog.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.zone.blog.model.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    
}
