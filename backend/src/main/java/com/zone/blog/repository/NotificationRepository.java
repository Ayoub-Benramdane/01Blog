package com.zone.blog.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.zone.blog.model.Notification;
import com.zone.blog.model.Status;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    int countByRecipient_IdAndStatus(UUID recipientId, Status status);

    List<Notification> findByRecipient_IdAndStatus(UUID recipientId, Status status);

    List<Notification> findByRecipient_Id(UUID recipientId);
}
