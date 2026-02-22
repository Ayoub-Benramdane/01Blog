package com.zone.blog.service;

import java.util.List;
import java.util.UUID;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.zone.blog.dto.request.CommentRequest;
import com.zone.blog.dto.response.CommentDTO;
import com.zone.blog.helper.EntityToDto;
import com.zone.blog.model.Comment;
import com.zone.blog.model.Post;
import com.zone.blog.model.User;
import com.zone.blog.repository.CommentRepository;

@Service
public class CommentService {
    private final CommentRepository commentRepository;
    private final UserService userService;
    private final PostService postService;
    private final EntityToDto entityToDto;

    public CommentService(CommentRepository commentRepository, UserService userService, PostService postService, EntityToDto entityToDto) {
        this.commentRepository = commentRepository;
        this.userService = userService;
        this.postService = postService;
        this.entityToDto = entityToDto;
    }

    @Transactional(readOnly = true)
    public List<CommentDTO> getCommentsByPostId(UUID postId) {
        List<Comment> comments = commentRepository.findByPostIdOrderByCreatedAtDesc(postId);

        return comments.stream()
                .map(entityToDto::convertToCommentDTO)
                .toList();
    }

    @Transactional(rollbackFor = Exception.class)
    public CommentDTO saveComment(CommentRequest commentRequest) {
        User user = userService.getUserById(commentRequest.getAuthorId());
        Post post = postService.findPostById(commentRequest.getPostId());

        Comment comment = new Comment();
        comment.setAuthor(user);
        comment.setContent(commentRequest.getContent());
        comment.setPost(post);
        commentRepository.save(comment);

        return entityToDto.convertToCommentDTO(comment);
    }

    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<String> deleteComment(Long commentId, UUID userId) {
        Comment comment = findCommentById(commentId);
        if (comment == null) {
            return ResponseEntity.notFound().build();
        }
        
        if (!comment.getAuthor().getId().equals(userId)) {
            return ResponseEntity.status(403).body("You are not authorized to delete this comment");
        }

        commentRepository.delete(comment);  
        return ResponseEntity.ok("Comment deleted successfully");
    }

    @Cacheable(value = "comments", key = "#commentId")
    @Transactional(readOnly = true)
    public Comment findCommentById(Long commentId) {
        return commentRepository.findById(commentId)
                .orElseThrow(() -> new com.zone.blog.exception.ResourceNotFoundException("COMMENT_NOT_FOUND",
                        "Comment not found"));
    }
}