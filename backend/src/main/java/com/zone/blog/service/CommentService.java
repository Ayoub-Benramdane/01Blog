package com.zone.blog.service;

import java.util.List;
import java.util.UUID;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.zone.blog.config.CustomUserDetails;
import com.zone.blog.dto.request.CommentRequest;
import com.zone.blog.dto.response.CommentDTO;
import com.zone.blog.exception.ForbiddenException;
import com.zone.blog.exception.NotFoundException;
import com.zone.blog.exception.UnauthorizedException;
import com.zone.blog.helper.EntityToDto;
import com.zone.blog.model.Comment;
import com.zone.blog.model.Post;
import com.zone.blog.model.Type;
import com.zone.blog.model.User;
import com.zone.blog.repository.CommentRepository;

@Service
public class CommentService {
    private final CommentRepository commentRepository;
    private final UserService userService;
    private final NotificationService notificationService;
    private final PostService postService;
    private final EntityToDto entityToDto;

    public CommentService(CommentRepository commentRepository, UserService userService, NotificationService notificationService, PostService postService, EntityToDto entityToDto) {
        this.commentRepository = commentRepository;
        this.userService = userService;
        this.notificationService = notificationService;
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

        notificationService.notifyPostAuthor(post, user, Type.NEW_COMMENT);

        return entityToDto.convertToCommentDTO(comment);
    }

    @Transactional(rollbackFor = Exception.class)
    public String deleteComment(Long commentId, CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }
        
        Comment comment = findCommentById(commentId);
        if (!comment.getAuthor().getId().equals(userDetails.getUserId())) {
            throw new ForbiddenException("You are not authorized to delete this comment");
        }

        commentRepository.delete(comment);  
        return "Comment deleted successfully";
    }

    @Cacheable(value = "comments", key = "#commentId")
    @Transactional(readOnly = true)
    public Comment findCommentById(Long commentId) {
        return commentRepository.findById(commentId)
                .orElseThrow(() -> new NotFoundException("Comment not found"));
    }
}