package com.zone.blog.helper;

import java.util.List;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Component;

import com.zone.blog.config.CustomUserDetails;
import com.zone.blog.dto.response.AuthorDTO;
import com.zone.blog.dto.response.CategoryDTO;
import com.zone.blog.dto.response.CommentDTO;
import com.zone.blog.dto.response.FeedResponse;
import com.zone.blog.dto.response.MediaDTO;
import com.zone.blog.dto.response.UserDTO;
import com.zone.blog.model.Category;
import com.zone.blog.model.Comment;
import com.zone.blog.model.Media;
import com.zone.blog.model.Post;
import com.zone.blog.model.User;

@Component
public class EntityToDto {

        public UserDTO convertToUserDTO(CustomUserDetails userDetails, User user, boolean isFollowing,
                        int followersCount, int followingCount) {

                UserDTO userDto = new UserDTO();
                userDto.setId(user.getId());
                userDto.setUsername(user.getUsername());
                userDto.setFirstname(user.getFirstname());
                userDto.setLastname(user.getLastname());
                userDto.setEmail(user.getEmail());
                userDto.setAvatar(user.getAvatar());
                userDto.setCover(user.getCover());
                userDto.setRole(user.getRole());
                userDto.setBio(user.getBio());
                userDto.setStatus(user.getStatus());
                userDto.setCreatedAt(user.getCreatedAt());
                userDto.setMe(user.getId().equals(userDetails.getUserId()));
                userDto.setFollowing(isFollowing);
                userDto.setFollowersCount(followersCount);
                userDto.setFollowingCount(followingCount);
                return userDto;
        }

        public FeedResponse convertToFeedResponse(Post post, Set<Media> media, Set<Category> categories,
                        UUID currentUserId, int likesCount, int commentsCount, boolean isLiked, boolean isBookmarked) {
                List<MediaDTO> mediaDTO = media.stream()
                                .map(m -> new MediaDTO(m.getId(), m.getUrl(), m.getType()))
                                .toList();

                List<CategoryDTO> categoriesDTO = categories.stream()
                                .map(c -> new CategoryDTO(c.getId(), c.getName(), c.getIcon(), c.getColor(),
                                                c.getBackground()))
                                .toList();

                AuthorDTO author = new AuthorDTO(
                                post.getAuthor().getId(),
                                post.getAuthor().getUsername(),
                                post.getAuthor().getFirstname(),
                                post.getAuthor().getLastname(),
                                post.getAuthor().getAvatar(),
                                post.getAuthor().getRole(),
                                post.getAuthor().getStatus());

                return new FeedResponse(
                                post.getId(),
                                post.getTitle(),
                                post.getContent(),
                                mediaDTO,
                                categoriesDTO,
                                author,
                                post.getCreatedAt(),
                                Boolean.TRUE.equals(post.getIsUpdated()),
                                isLiked,
                                isBookmarked,
                                post.getStatus(),
                                likesCount,
                                commentsCount);
        }

        public CommentDTO convertToCommentDTO(Comment comment) {
                CommentDTO commentDto = new CommentDTO();
                commentDto.setId(comment.getId());
                commentDto.setContent(comment.getContent());
                UserDTO authorDto = new UserDTO();
                authorDto.setId(comment.getAuthor().getId());
                authorDto.setUsername(comment.getAuthor().getUsername());
                authorDto.setAvatar(comment.getAuthor().getAvatar());
                authorDto.setFirstname(comment.getAuthor().getFirstname());
                authorDto.setLastname(comment.getAuthor().getLastname());
                commentDto.setAuthor(authorDto);
                commentDto.setCreatedAt(comment.getCreatedAt());

                return commentDto;
        }

        public CategoryDTO convertToCategoryDTO(Category category) {
                return new CategoryDTO(
                                category.getId(),
                                category.getName(),
                                category.getIcon(),
                                category.getColor(),
                                category.getBackground());
        }
}
