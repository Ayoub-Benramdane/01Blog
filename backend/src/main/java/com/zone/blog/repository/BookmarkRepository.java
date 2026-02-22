package com.zone.blog.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.zone.blog.model.Bookmark;
import com.zone.blog.model.Post;
import com.zone.blog.model.User;

public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {
    boolean existsByPostIdAndUserId(UUID postId, UUID userId);

    Bookmark findByPostAndUser(Post post, User user);

    @Query("""
                select b.post.id
                from Bookmark b
                where b.user.id = :userId
                  and b.post.id in :postIds
            """)
    List<UUID> findBookmarkedPostIdsByUserId(@Param("userId") UUID userId, @Param("postIds") List<UUID> postIds);
}
