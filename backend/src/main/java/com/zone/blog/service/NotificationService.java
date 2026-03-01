package com.zone.blog.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.zone.blog.config.CustomUserDetails;
import com.zone.blog.dto.response.NotificationDTO;
import com.zone.blog.helper.EntityToDto;
import com.zone.blog.model.Follow;
import com.zone.blog.model.Notification;
import com.zone.blog.model.Post;
import com.zone.blog.model.Type;
import com.zone.blog.repository.FollowRepository;
import com.zone.blog.repository.NotificationRepository;

@Service
public class NotificationService {

    private final EntityToDto entityToDto;

    private final FollowRepository followRepository;
    private final NotificationRepository notificationRepository;

    public NotificationService(EntityToDto entityToDto, FollowRepository followRepository, NotificationRepository notificationRepository) {
         this.notificationRepository = notificationRepository;
        this.followRepository = followRepository;
        this.entityToDto = entityToDto;
    }

    public void notifyFollowersOfNewPost(Post postModel) {
        List<Follow> followers = followRepository.findFollowersByFollowed_Id(postModel.getAuthor().getId());
        for (Follow follow : followers) {
            Notification notification = new Notification();
            notification.setType(Type.NEW_POST);
            notification.setRecipient(follow.getFollower());
            notification.setActor(postModel.getAuthor());
            notification.setPost(postModel);
            notificationRepository.save(notification);
        }
    }

    public List<NotificationDTO> getNotifications(CustomUserDetails userDetails) {
            List<Notification> notifications = notificationRepository.findAll();
            return notifications.stream().map(notification -> {
                NotificationDTO dto = new NotificationDTO();
                dto.setId(notification.getId());
                dto.setType(notification.getType());
                dto.setActor(entityToDto.convertToUserDTO(userDetails, notification.getActor()));
                dto.setReferenceId(notification.getPost().getId());
                dto.setStatus(notification.getStatus());
                return dto;
            }).toList();
    }
}
