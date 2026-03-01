package com.zone.blog.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.zone.blog.model.Follow;

public interface FollowRepository extends JpaRepository<Follow, Long> {
    boolean existsByFollower_IdAndFollowed_Id(UUID followerId, UUID followedId);

    int countByFollowed_Id(UUID userId);

    int countByFollower_Id(UUID userId);

    Follow findByFollower_IdAndFollowed_Id(UUID followerId, UUID followedId);

    List<Follow> findFollowersByFollowed_Id(UUID followedId);

    List<Follow> findFollowingByFollower_Id(UUID followerId);

    void deleteByFollowedId(UUID followedId);

    void deleteByFollowerId(UUID followerId);
}
