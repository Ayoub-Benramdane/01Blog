package com.zone.blog.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.zone.blog.model.Like;
import com.zone.blog.model.Post;
import com.zone.blog.model.User;

public interface LikeRepository extends JpaRepository<Like, Long> {
    boolean existsByPostIdAndUserId(UUID postId, UUID userId);

    @Modifying
    @Query("DELETE FROM Like l WHERE l.post.id = :postId AND l.user.id = :userId")
    void deleteByPostIdAndUserId(@Param("postId") UUID postId, @Param("userId") UUID userId);

    int countByPostId(UUID postId);

    @Query("SELECT l.post.id, COUNT(l) FROM Like l WHERE l.post.id IN :postIds GROUP BY l.post.id")
    List<Object[]> countByPostIds(@Param("postIds") List<UUID> postIds);

    Like findByPostAndUser(Post post, User user);

    @Query("""
                SELECT l.post.id
                FROM Like l
                WHERE l.user.id = :userId
                  AND l.post.id IN :postIds
            """)
    List<UUID> findLikedPostIdsByUserId(@Param("userId") UUID userId, @Param("postIds") List<UUID> postIds);

}
