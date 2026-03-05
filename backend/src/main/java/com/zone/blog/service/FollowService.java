package com.zone.blog.service;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.zone.blog.exception.BadRequestException;
import com.zone.blog.model.Follow;
import com.zone.blog.model.Type;
import com.zone.blog.model.User;
import com.zone.blog.repository.FollowRepository;


@Service
public class FollowService {

    public final FollowRepository followRepository;
    public final NotificationService notificationService;

    public FollowService(FollowRepository followRepository, NotificationService notificationService) {
        this.followRepository = followRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public boolean isFollowing(UUID followerId, UUID followedId) {
        return followRepository.existsByFollower_IdAndFollowed_Id(followerId, followedId);
    }

    @Transactional(readOnly = true)
    public int countFollowers(UUID userId) {
        return followRepository.countByFollowed_Id(userId);
    }

    @Transactional(readOnly = true)
    public int countFollowing(UUID userId) {
        return followRepository.countByFollower_Id(userId);
    }

    @Transactional(rollbackFor = Exception.class)
    public void followUser(User currentUser, User userToFollow) {
        if (currentUser.getId().equals(userToFollow.getId())) {
            throw new BadRequestException("Cannot follow yourself");
        }
        Follow follow = followRepository.findByFollower_IdAndFollowed_Id(currentUser.getId(), userToFollow.getId());
        if (follow != null) {
            throw new BadRequestException("Already following");
        }
        Follow newFollow = new Follow();
        newFollow.setFollower(currentUser);
        newFollow.setFollowed(userToFollow);
        followRepository.save(newFollow);


        notificationService.notifyFollowing(currentUser, userToFollow, Type.NEW_FOLLOWER);
    }

    @Transactional(rollbackFor = Exception.class)
    public void unfollowUser(User currentUser, User userToUnfollow) {
        if (currentUser.getId().equals(userToUnfollow.getId())) {
            throw new BadRequestException("Cannot unfollow yourself");
        }
        Follow follow = followRepository.findByFollower_IdAndFollowed_Id(currentUser.getId(), userToUnfollow.getId());
        if (follow != null) {
            followRepository.delete(follow);
        } else {
            throw new BadRequestException("Not following");
        }
    }

    @Transactional(readOnly = true)
    public java.util.List<User> getFollowers(UUID userId) {
        List<Follow> followers = followRepository.findFollowersByFollowed_Id(userId);
        return followers.stream().map(Follow::getFollower).toList();
    }

    @Transactional(readOnly = true)
    public java.util.List<User> getFollowing(UUID userId) {
        List<Follow> following = followRepository.findFollowingByFollower_Id(userId);
        return following.stream().map(Follow::getFollowed).toList();
    }
}
