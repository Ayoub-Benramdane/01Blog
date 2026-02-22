package com.zone.blog.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.zone.blog.model.Media;

@Repository
public interface MediaRepository extends JpaRepository<Media, UUID> {
    @Query("SELECT m FROM Media m WHERE m.post.id IN :postIds")
    List<Media> findMediaByPostIds(List<UUID> postIds);

    void deleteByPostIdAndUrlNotIn(UUID postId, List<String> urls);
}
