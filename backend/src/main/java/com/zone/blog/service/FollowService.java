package com.zone.blog.service;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.zone.blog.model.Follow;
import com.zone.blog.model.User;
import com.zone.blog.repository.FollowRepository;

@Service
public class FollowService {

    public final FollowRepository followRepository;

    public FollowService(FollowRepository followRepository) {
        this.followRepository = followRepository;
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
    public String followUser(User currentUser, User userToFollow) {
        Follow follow = new Follow();
        follow.setFollower(currentUser);
        follow.setFollowed(userToFollow);
        followRepository.save(follow);
        return "Followed successfully";
    }

    @Transactional(rollbackFor = Exception.class)
    public String unfollowUser(User currentUser, User userToUnfollow) {
        Follow follow = followRepository.findByFollower_IdAndFollowed_Id(currentUser.getId(), userToUnfollow.getId());
        if (follow != null) {
            followRepository.delete(follow);
            return "Unfollowed successfully";
        } else {
            return "Not following";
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
