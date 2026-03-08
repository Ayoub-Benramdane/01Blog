package com.zone.blog.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.zone.blog.config.CustomUserDetails;
import com.zone.blog.dto.response.NotificationDTO;
import com.zone.blog.helper.EntityToDto;
import com.zone.blog.model.Follow;
import com.zone.blog.model.Notification;
import com.zone.blog.model.Post;
import com.zone.blog.model.Status;
import com.zone.blog.model.Type;
import com.zone.blog.model.User;
import com.zone.blog.repository.FollowRepository;
import com.zone.blog.repository.NotificationRepository;

@Service
public class NotificationService {

    private final EntityToDto entityToDto;

    private final FollowRepository followRepository;
    private final NotificationRepository notificationRepository;

    public NotificationService(EntityToDto entityToDto, FollowRepository followRepository,
            NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
        this.followRepository = followRepository;
        this.entityToDto = entityToDto;
    }

    public void notifyFollowing(User actor, User recipient, Type type) {
        if (actor.getId().equals(recipient.getId())) {
            return;
        }
        Notification notification = new Notification();
        notification.setType(type);
        notification.setRecipient(recipient);
        notification.setActor(actor);
        notification.setStatus(Status.UNREAD);
        notificationRepository.save(notification);
    }

    public void notifyFollowersOfNewPost(Post post) {
        List<Follow> followers = followRepository.findFollowersByFollowed_Id(post.getAuthor().getId());
        for (Follow follow : followers) {
            Notification notification = new Notification();
            notification.setType(Type.NEW_POST);
            notification.setRecipient(follow.getFollower());
            notification.setActor(post.getAuthor());
            notification.setPost(post);
            notification.setStatus(Status.UNREAD);
            notificationRepository.save(notification);
        }
    }

    public void notifyPostAuthor(Post post, User actor, Type type) {
        if (post.getAuthor().getId().equals(actor.getId())) {
            return;
        }
        Notification notification = new Notification();
        notification.setType(type);
        notification.setRecipient(post.getAuthor());
        notification.setActor(actor);
        notification.setPost(post);
        notification.setStatus(Status.UNREAD);
        notificationRepository.save(notification);
    }

    public void notifyAdmin(User admin, Post post, User actor, Type type) {
        if (post != null && post.getAuthor().getId().equals(actor.getId())) {
            return;
        }
        Notification notification = new Notification();
        notification.setType(type);
        notification.setRecipient(admin);
        notification.setActor(actor);
        if (post != null) {
            notification.setPost(post);
        }
        notification.setStatus(Status.UNREAD);
        notificationRepository.save(notification);
    }

    public List<NotificationDTO> getNotifications(CustomUserDetails userDetails) {
        List<Notification> notifications = notificationRepository.findByRecipient_Id(userDetails.getUserId());
        return notifications.stream().map(notification -> {
            NotificationDTO dto = new NotificationDTO();
            dto.setId(notification.getId());
            dto.setType(notification.getType());
            dto.setActor(entityToDto.convertToUserDTO(userDetails, notification.getActor(), false, 0, 0));
            if (notification.getPost() != null) {
                dto.setReferenceId(notification.getPost().getId());
            }
            dto.setStatus(notification.getStatus());
            dto.setCreatedAt(notification.getCreatedAt());
            return dto;
        }).toList();
    }

    public int getUnreadCount(CustomUserDetails userDetails) {
        return notificationRepository.countByRecipient_IdAndStatus(userDetails.getUserId(), Status.UNREAD);
    }

    public Void markAsRead(Long id, CustomUserDetails userDetails) {
        Notification notification = notificationRepository.findById(id).orElseThrow(() -> new RuntimeException("Notification not found"));
        if (!notification.getRecipient().getId().equals(userDetails.getUserId())) {
            throw new RuntimeException("Unauthorized");
        }
        notification.setStatus(Status.READ);
        notificationRepository.save(notification);
        return null;
    }

    public Void markAllAsRead(CustomUserDetails userDetails) {
        List<Notification> notifications = notificationRepository.findByRecipient_IdAndStatus(userDetails.getUserId(), Status.UNREAD);
        notifications.forEach(notification -> {
            notification.setStatus(Status.READ);
            notificationRepository.save(notification);
        });
        return null;
    }
}
