package com.zone.blog.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.zone.blog.model.Post;
import com.zone.blog.model.Status;

public  interface PostRepository extends JpaRepository<Post, UUID> {

        @Query("""
                        SELECT p FROM Post p
                        WHERE (p.author.id = :currentUser
                            OR p.author.id IN (
                                SELECT f.followed.id
                                FROM Follow f
                                WHERE f.follower.id = :currentUser
                            ))
                        AND p.author.status = 'ACTIVE'
                        ORDER BY p.createdAt DESC, p.id DESC
                        """)
        List<Post> getFirstFeedPosts(UUID currentUser, Pageable pageable);

        @Query("""
                        SELECT p FROM Post p
                        WHERE (p.author.id = :currentUser
                            OR p.author.id IN (
                                SELECT f.followed.id
                                FROM Follow f
                                WHERE f.follower.id = :currentUser
                            ))
                        AND p.author.status = 'ACTIVE'
                        AND p.createdAt < :lastCreatedAt
                        ORDER BY p.createdAt DESC, p.id DESC
                        """)
        List<Post> getFeedPostsAfter(UUID currentUser, LocalDateTime lastCreatedAt, Pageable pageable);

        Page<Post> findByAuthorIdOrderByCreatedAtDesc(UUID authorId, Pageable pageable);

        @Query("""
                        SELECT p FROM Post p
                        WHERE p.author.id = :currentUser
                        AND p.createdAt < :lastCreatedAt
                        ORDER BY p.createdAt DESC
                        """)
        List<Post> findAfterByAuthorIdOrderByCreatedAtDesc(UUID currentUser, LocalDateTime lastCreatedAt,
                        Pageable pageable);

        @Query("""
                        SELECT p FROM Post p
                        JOIN p.likes l
                        WHERE l.user.id = :userId
                        ORDER BY p.createdAt DESC
                        """)
        Page<Post> findLikedPostsByUserId(UUID userId, Pageable pageable);

        @Query("""
                        SELECT p FROM Post p
                        JOIN p.likes l
                        WHERE l.user.id = :userId
                        AND p.createdAt < :lastCreatedAt
                        ORDER BY p.createdAt DESC
                        """)
        List<Post> findLikedPostsAfterByUserId(UUID userId, LocalDateTime lastCreatedAt, Pageable pageable);

        @Query("""
                        SELECT p FROM Post p
                        JOIN p.bookmarks b
                        WHERE b.user.id = :userId
                        ORDER BY p.createdAt DESC
                        """)
        Page<Post> findBookmarkedPostsByUserId(UUID userId, Pageable pageable);

        @Query("""
                        SELECT p FROM Post p
                        JOIN p.bookmarks b
                        WHERE b.user.id = :userId
                        AND p.createdAt < :lastCreatedAt
                        ORDER BY p.createdAt DESC
                        """)
        List<Post> findBookmarkedPostsAfterByUserId(UUID userId, LocalDateTime lastCreatedAt, Pageable pageable);

        @Query("""
                                                SELECT p FROM Post p
                        LEFT JOIN p.likes l
                        LEFT JOIN p.comments c
                        WHERE
                            (:category IS NULL OR EXISTS (
                                SELECT cat FROM p.categories cat
                                WHERE cat.id = :category
                            ))
                        AND
                            p.author.id != :currentUser
                        AND
                            NOT EXISTS (
                                SELECT 1
                                FROM Follow f
                                WHERE f.follower.id = :currentUser
                                AND f.followed.id = p.author.id
                            )
                        GROUP BY p
                        ORDER BY
                            CASE
                                WHEN :filter = 'trending'
                                THEN (COUNT(DISTINCT l) + COUNT(DISTINCT c))
                                ELSE 0
                            END DESC,
                            p.createdAt DESC
                        """)
        Page<Post> getExplorePosts(@Param("currentUser") UUID currentUser, @Param("category") Long category,
                        @Param("filter") String filter, Pageable pageable);

        @Query("""
                            SELECT p FROM Post p
                            LEFT JOIN p.likes l
                            LEFT JOIN p.comments c
                            WHERE (:category IS NULL OR EXISTS (
                                SELECT cat FROM p.categories cat
                                WHERE cat.id = :category
                            ))
                            AND p.author.id != :currentUser
                            AND p.author.id NOT IN (
                                SELECT f.followed.id
                                FROM Follow f
                                WHERE f.follower.id = :currentUser
                            )
                            GROUP BY p
                            ORDER BY
                                CASE
                                    WHEN :filter = 'trending'
                                    THEN (COUNT(DISTINCT l) + COUNT(DISTINCT c))
                                    ELSE 0
                                END DESC,
                                p.createdAt DESC
                        """)
        Page<Post> getExplorePostsAfter(@Param("currentUser") UUID currentUser, @Param("category") Long category,
                        @Param("lastCreatedAt") LocalDateTime lastCreatedAt, @Param("filter") String filter,
                        Pageable pageable);

        @Override
        @EntityGraph(attributePaths = { "media", "likes", "categories" })
        Optional<Post> findById(UUID id);

        @Modifying
        @Query("UPDATE Post p SET p.status = :status WHERE p.author.id = :authorId")
        void deletePostsByAuthorId(@Param("authorId") UUID authorId, @Param("status") Status status);

        long countByStatusNot(Status status);

        long countByCreatedAtGreaterThanEqualAndStatusNot(LocalDateTime createdAt, Status status);

        List<Post> findByOrderByCreatedAtDesc();

        int countByAuthorIdAndStatusNot(UUID authorId, Status status);
}
