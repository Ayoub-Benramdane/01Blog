package com.zone.blog.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.zone.blog.config.CustomUserDetails;
import com.zone.blog.dto.request.PostRequest;
import com.zone.blog.dto.response.FeedPageResponse;
import com.zone.blog.dto.response.FeedResponse;
import com.zone.blog.exception.BadRequestException;
import com.zone.blog.exception.FollowRequiredException;
import com.zone.blog.exception.ForbiddenException;
import com.zone.blog.exception.NotFoundException;
import com.zone.blog.exception.UnauthorizedException;
import com.zone.blog.helper.EntityToDto;
import com.zone.blog.model.Bookmark;
import com.zone.blog.model.Category;
import com.zone.blog.model.Follow;
import com.zone.blog.model.Like;
import com.zone.blog.model.Media;
import com.zone.blog.model.Notification;
import com.zone.blog.model.Post;
import com.zone.blog.model.Report;
import com.zone.blog.model.Role;
import com.zone.blog.model.Status;
import com.zone.blog.model.Type;
import com.zone.blog.model.User;
import com.zone.blog.repository.BookmarkRepository;
import com.zone.blog.repository.CategoryRepository;
import com.zone.blog.repository.CommentRepository;
import com.zone.blog.repository.FollowRepository;
import com.zone.blog.repository.LikeRepository;
import com.zone.blog.repository.MediaRepository;
import com.zone.blog.repository.NotificationRepository;
import com.zone.blog.repository.PostRepository;
import com.zone.blog.repository.ReportRepository;
import com.zone.blog.repository.UserRepository;
import com.zone.blog.service.FileStorageService.StoredFile;
import com.zone.blog.service.FileStorageService.StoredMediaType;

@Service
public class PostService {

    private final NotificationService notificationService;
    private final FileStorageService fileStorageService;

    private final PostRepository postRepository;
    private final ReportRepository reportRepository;
    private final MediaRepository mediaRepository;
    private final LikeRepository likeRepository;
    private final BookmarkRepository bookmarkRepository;
    private final CommentRepository commentRepository;
    private final FollowRepository followRepository;
    private final NotificationRepository notificationRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final EntityToDto entityToDto;

    public PostService(PostRepository postRepository, NotificationService notificationService,
            ReportRepository reportRepository,
            NotificationRepository notificationRepository,
            CategoryRepository categoryRepository,
            LikeRepository likeRepository, BookmarkRepository bookmarkRepository,
            UserRepository userRepository, FileStorageService fileStorageService, MediaRepository mediaRepository,
            CommentRepository commentRepository, EntityToDto entityToDto, FollowRepository followRepository) {
        this.postRepository = postRepository;
        this.notificationService = notificationService;
        this.reportRepository = reportRepository;
        this.categoryRepository = categoryRepository;
        this.likeRepository = likeRepository;
        this.bookmarkRepository = bookmarkRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.followRepository = followRepository;
        this.commentRepository = commentRepository;
        this.fileStorageService = fileStorageService;
        this.mediaRepository = mediaRepository;
        this.entityToDto = entityToDto;
    }

    @Transactional(rollbackFor = Exception.class)
    public FeedResponse createPost(PostRequest postData) {
        if (postData.getMedia() != null && postData.getMedia().size() > 10) {
            throw new BadRequestException("You can upload a maximum of 10 media files per post");
        }

        Set<Category> categories = categoryRepository.findCategoriesByIdIn(postData.getCategories());

        if (categories.isEmpty()) {
            categories = categoryRepository.findCategoriesByIdIn(List.of(1L));
        }

        User author = userRepository.getUserByUsername(postData.getAuthor());

        Post postModel = new Post();
        postModel.setTitle(postData.getTitle());
        postModel.setContent(postData.getContent());
        postModel.setAuthor(author);
        postModel.setCategories(categories);

        postRepository.save(postModel);
        postRepository.flush();

        Set<Media> feedMedia = new HashSet<>();
        if (postData.getMedia() != null && !postData.getMedia().isEmpty()) {
            for (MultipartFile mediaFile : postData.getMedia()) {
                StoredFile storedFile = fileStorageService.storeFileWithMetadata(mediaFile, "post");
                Media media = new Media();
                if (storedFile.mediaType() == StoredMediaType.IMAGE) {
                    media.setUrl("posts/images/" + storedFile.fileName());
                    media.setType("IMAGE");
                } else if (storedFile.mediaType() == StoredMediaType.VIDEO) {
                    media.setUrl("posts/videos/" + storedFile.fileName());
                    media.setType("VIDEO");
                } else {
                    throw new BadRequestException("Unsupported media type: " + storedFile.mimeType());
                }
                media.setPost(postModel);
                feedMedia.add(media);
                mediaRepository.save(media);
            }
            mediaRepository.flush();
        }

        notificationService.notifyFollowersOfNewPost(postModel);

        return entityToDto.convertToFeedResponse(postModel, feedMedia, categories, author.getId(), 0,
                0, false, false);
    }

    @Transactional(rollbackFor = Exception.class)
    @CacheEvict(value = "posts", key = "#postData.id")
    public FeedResponse updatePost(PostRequest postData) {
        Post postModel = findPostById(postData.getId());

        Set<Category> categories = categoryRepository.findCategoriesByIdIn(postData.getCategories());

        if (categories.isEmpty()) {
            categories = categoryRepository.findCategoriesByIdIn(List.of(1L));
        }

        postModel.setTitle(postData.getTitle());
        postModel.setContent(postData.getContent());
        postModel.setCategories(categories);
        postModel.setIsUpdated(true);

        postRepository.save(postModel);
        postRepository.flush();

        Set<Media> feedMedia = new HashSet<>();

        if (postData.getExistingMediaPaths() != null) {
            List<String> existingMediaPaths = new ArrayList<>();
            for (String path : postData.getExistingMediaPaths()) {
                int beginIndex = path.indexOf("posts/");
                if (beginIndex == -1) {
                    throw new BadRequestException("Invalid media path: " + path);
                }
                String newPath = path.substring(beginIndex);
                existingMediaPaths.add(newPath);
            }
            mediaRepository.deleteByPostIdAndUrlNotIn(postModel.getId(), existingMediaPaths);
            feedMedia.addAll(mediaRepository.findMediaByPostIds(List.of(postModel.getId())));
        }

        if (postData.getMedia() != null && !postData.getMedia().isEmpty()) {
            for (MultipartFile mediaFile : postData.getMedia()) {
                StoredFile storedFile = fileStorageService.storeFileWithMetadata(mediaFile, "post");
                Media media = new Media();
                if (storedFile.mediaType() == StoredMediaType.IMAGE) {
                    media.setUrl("posts/images/" + storedFile.fileName());
                    media.setType("IMAGE");
                } else if (storedFile.mediaType() == StoredMediaType.VIDEO) {
                    media.setUrl("posts/videos/" + storedFile.fileName());
                    media.setType("VIDEO");
                } else {
                    throw new BadRequestException("Unsupported media type: " + storedFile.mimeType());
                }
                media.setPost(postModel);
                feedMedia.add(media);
                mediaRepository.save(media);
            }
            mediaRepository.flush();
        }

        boolean isLiked = likeRepository.existsByPostIdAndUserId(postModel.getId(), postModel.getAuthor().getId());
        boolean isBookmarked = bookmarkRepository.existsByPostIdAndUserId(postModel.getId(),
                postModel.getAuthor().getId());
        int likesCount = likeRepository.countByPostId(postModel.getId());
        int commentsCount = commentRepository.countByPostId(postModel.getId());

        return entityToDto.convertToFeedResponse(postModel, feedMedia, categories,
                postModel.getAuthor().getId(), likesCount, commentsCount, isLiked, isBookmarked);
    }

    @Transactional(rollbackFor = Exception.class)
    public FeedResponse likePost(UUID postId, UUID userId) {
        Post post = findPostById(postId);

        User user = userRepository.findUserById(userId);

        boolean alreadyLiked = likeRepository.existsByPostIdAndUserId(post.getId(), user.getId());
        if (alreadyLiked) {
            likeRepository.deleteByPostIdAndUserId(post.getId(), user.getId());

            Notification notification = notificationRepository.findAll().stream()
                    .filter(n -> n.getPost() != null && n.getPost().getId().equals(postId) && n.getActor().getId().equals(user.getId())
                            && n.getType() == Type.NEW_LIKE)
                    .findFirst()
                    .orElse(null);
            notificationRepository.delete(notification);
        } else {
            Like like = new Like();
            like.setPost(post);
            like.setUser(user);
            likeRepository.save(like);

            notificationService.notifyPostAuthor(post, user, Type.NEW_LIKE);
        }

        int likesCount = likeRepository.countByPostId(post.getId());
        int commentsCount = commentRepository.countByPostId(post.getId());
        boolean isBookmarked = bookmarkRepository.existsByPostIdAndUserId(post.getId(), user.getId());

        return entityToDto.convertToFeedResponse(post, post.getMedia(), post.getCategories(), user.getId(), likesCount,
                commentsCount, alreadyLiked, isBookmarked);
    }

    @Transactional(rollbackFor = Exception.class)
    public FeedResponse bookmarkPost(UUID postId, CustomUserDetails userDetails) {

        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        Post post = findPostById(postId);
        User user = userRepository.findUserById(userDetails.getUserId());

        boolean alreadyBookmarked = bookmarkRepository.existsByPostIdAndUserId(post.getId(), user.getId());

        if (alreadyBookmarked) {
            Bookmark existingBookmark = bookmarkRepository.findByPostAndUser(post, user);
            bookmarkRepository.delete(existingBookmark);

            Notification notification = notificationRepository.findAll().stream()
                    .filter(n -> n.getPost() != null && n.getPost().getId().equals(postId) && n.getActor().getId().equals(user.getId())
                            && n.getType() == Type.NEW_BOOKMARK)
                    .findFirst()
                    .orElse(null);
            notificationRepository.delete(notification);
        } else {
            Bookmark bookmark = new Bookmark();
            bookmark.setPost(post);
            bookmark.setUser(user);

            bookmarkRepository.save(bookmark);

            notificationService.notifyPostAuthor(post, user, Type.NEW_BOOKMARK);
        }

        int likesCount = likeRepository.countByPostId(post.getId());
        int commentsCount = commentRepository.countByPostId(post.getId());
        boolean isLiked = likeRepository.existsByPostIdAndUserId(post.getId(), user.getId());

        return entityToDto.convertToFeedResponse(post, post.getMedia(), post.getCategories(), user.getId(), likesCount,
                commentsCount, isLiked, !alreadyBookmarked);
    }

    @Transactional(rollbackFor = Exception.class)
    public String reportPost(UUID postId, String reason, CustomUserDetails userDetails) {

        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        Post post = findPostById(postId);
        User user = userRepository.findUserById(userDetails.getUserId());

        Report existingReport = reportRepository.findByPostAndReporter_Id(post, user.getId());
        if (existingReport != null) {
            throw new BadRequestException("You have already reported this post");
        }

        try {
            Report report = new Report();
            report.setPost(post);
            report.setReporter(user);
            report.setReason(reason);
            reportRepository.save(report);

            User admin = userRepository.findUserByRole(Role.ADMIN);

            notificationService.notifyAdmin(admin, post, user, Type.POST_REPORTED);
            return "Post reported successfully";
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to report post");
        }
    }

    @CacheEvict(value = "posts", key = "#postId")
    @Transactional(rollbackFor = Exception.class)
    public String deletePost(UUID postId, CustomUserDetails userDetails) {

        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        Post post = findPostById(postId);
        if (!post.getAuthor().getId().equals(userDetails.getUserId())) {
            throw new ForbiddenException("You are not authorized to delete this post");
        }
        postRepository.delete(post);

        return "Post deleted successfully";
    }

    @Transactional(readOnly = true)
    public FeedPageResponse getFeedPosts(CustomUserDetails userDetails, LocalDateTime lastCreatedAt, int size) {
        if (size <= 0)
            size = 10;

        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        UUID currentUserId = userDetails.getUserId();
        Pageable pageable = PageRequest.of(0, size);
        List<Post> postsPage = (lastCreatedAt == null) ? postRepository.getFirstFeedPosts(currentUserId, pageable)
                : postRepository.getFeedPostsAfter(currentUserId, lastCreatedAt, pageable);

        List<UUID> postIds = postsPage.stream().map(Post::getId).collect(Collectors.toList());

        Map<UUID, Integer> likesCountMap = likeRepository.countByPostIds(postIds).stream()
                .collect(Collectors.toMap(arr -> (UUID) arr[0], arr -> ((Long) arr[1]).intValue()));

        Map<UUID, Integer> commentsCountMap = commentRepository.countByPostIds(postIds).stream()
                .collect(Collectors.toMap(arr -> (UUID) arr[0], arr -> ((Long) arr[1]).intValue()));

        Set<UUID> likedPostIds = new HashSet<>(likeRepository.findLikedPostIdsByUserId(currentUserId, postIds));

        Set<UUID> bookmarkedPostIds = new HashSet<>(
                bookmarkRepository.findBookmarkedPostIdsByUserId(currentUserId, postIds));

        List<FeedResponse> feedResponses = postsPage
                .stream()
                .map(post -> entityToDto.convertToFeedResponse(post,
                        post.getMedia(),
                        post.getCategories(),
                        currentUserId, likesCountMap.getOrDefault(post.getId(), 0),
                        commentsCountMap.getOrDefault(post.getId(), 0), likedPostIds.contains(post.getId()),
                        bookmarkedPostIds.contains(post.getId())))
                .collect(Collectors.toList());

        return new FeedPageResponse(feedResponses, postsPage.size(), 0, size, 1, postsPage.size() < size);
    }

    @Transactional(readOnly = true)
    public FeedPageResponse getExplorePosts(String filter, Long category, CustomUserDetails userDetails,
            int page, int size) {
        if (size <= 0)
            size = 10;

        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        UUID currentUserId = userDetails.getUserId();
        Pageable pageable = PageRequest.of(page, size);
        Page<Post> postsPage = postRepository.getExplorePosts(currentUserId, category, filter, pageable);

        List<UUID> postIds = postsPage.stream().map(Post::getId).collect(Collectors.toList());

        Map<UUID, Integer> likesCountMap = likeRepository.countByPostIds(postIds).stream()
                .collect(Collectors.toMap(arr -> (UUID) arr[0], arr -> ((Long) arr[1]).intValue()));

        Map<UUID, Integer> commentsCountMap = commentRepository.countByPostIds(postIds).stream()
                .collect(Collectors.toMap(arr -> (UUID) arr[0], arr -> ((Long) arr[1]).intValue()));

        Set<UUID> likedPostIds = new HashSet<>(likeRepository.findLikedPostIdsByUserId(currentUserId, postIds));

        Set<UUID> bookmarkedPostIds = new HashSet<>(
                bookmarkRepository.findBookmarkedPostIdsByUserId(currentUserId, postIds));

        List<FeedResponse> feedResponses = postsPage.getContent().stream()
                .map(post -> entityToDto.convertToFeedResponse(post, post.getMedia(), post.getCategories(),
                        currentUserId, likesCountMap.getOrDefault(post.getId(), 0),
                        commentsCountMap.getOrDefault(post.getId(), 0), likedPostIds.contains(post.getId()),
                        bookmarkedPostIds.contains(post.getId())))
                .collect(Collectors.toList());

        return new FeedPageResponse(feedResponses, postsPage.getTotalElements(), postsPage.getNumber(),
                postsPage.getSize(), postsPage.getTotalPages(), postsPage.isLast());
    }

    @Transactional(readOnly = true)
    public FeedResponse getPostById(UUID id, CustomUserDetails userDetails) {

        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        Post post = findPostById(id);
        UUID currentUserId = userDetails.getUserId();
        if (currentUserId == null) {
            throw new FollowRequiredException(
                    post.getAuthor().getId(),
                    post.getAuthor().getUsername());
        }

        if (post.getStatus() == Status.HIDDEN && !post.getAuthor().getId().equals(currentUserId)
                && !userDetails.getRole().equals("ROLE_ADMIN")) {
            throw new NotFoundException("Post not found");
        }

        boolean isAuthor = post.getAuthor().getId().equals(currentUserId);

        Follow follow = followRepository.findFollowersByFollowed_Id(post.getAuthor().getId()).stream()
                .filter(f -> f.getFollower().getId().equals(currentUserId))
                .findFirst()
                .orElse(null);
        if (!isAuthor && follow == null && userDetails.getRole().equals("ROLE_USER")) {
            throw new FollowRequiredException(
                    post.getAuthor().getId(),
                    post.getAuthor().getUsername());
        }

        int likesCount = likeRepository.countByPostId(post.getId());
        int commentsCount = commentRepository.countByPostId(post.getId());
        boolean isLiked = likeRepository.existsByPostIdAndUserId(post.getId(), currentUserId);
        boolean isBookmarked = bookmarkRepository.existsByPostIdAndUserId(post.getId(), currentUserId);

        return entityToDto.convertToFeedResponse(
                post,
                post.getMedia(),
                post.getCategories(),
                currentUserId,
                likesCount,
                commentsCount,
                isLiked,
                isBookmarked);
    }

    @Transactional(readOnly = true)
    public FeedPageResponse getPostsByAuthorId(UUID authorId, CustomUserDetails userDetails,
            LocalDateTime lastCreatedAt,
            int size) {
        if (size <= 0)
            size = 10;

        UUID currentUserId = userDetails.getUserId();

        Pageable pageable = PageRequest.of(0, size);
        List<Post> posts = (lastCreatedAt == null)
                ? postRepository.findByAuthorIdOrderByCreatedAtDesc(authorId, pageable).getContent()
                : postRepository.findAfterByAuthorIdOrderByCreatedAtDesc(authorId, lastCreatedAt, pageable);

        List<UUID> postIds = posts.stream().map(Post::getId).collect(Collectors.toList());

        Map<UUID, Integer> likesCountMap = likeRepository.countByPostIds(postIds).stream()
                .collect(Collectors.toMap(arr -> (UUID) arr[0], arr -> ((Long) arr[1]).intValue()));

        Map<UUID, Integer> commentsCountMap = commentRepository.countByPostIds(postIds).stream()
                .collect(Collectors.toMap(arr -> (UUID) arr[0], arr -> ((Long) arr[1]).intValue()));

        Set<UUID> likedPostIds = new HashSet<>(likeRepository.findLikedPostIdsByUserId(currentUserId, postIds));
        Set<UUID> bookmarkedPostIds = new HashSet<>(
                bookmarkRepository.findBookmarkedPostIdsByUserId(currentUserId, postIds));

        List<FeedResponse> feedResponses = posts.stream()
                .map(post -> entityToDto.convertToFeedResponse(post, post.getMedia(), post.getCategories(),
                        currentUserId, likesCountMap.getOrDefault(post.getId(), 0),
                        commentsCountMap.getOrDefault(post.getId(), 0), likedPostIds.contains(post.getId()),
                        bookmarkedPostIds.contains(post.getId())))
                .collect(Collectors.toList());

        return new FeedPageResponse(feedResponses, posts.size(), 0, size, 1, posts.size() < size);
    }

    @Transactional(readOnly = true)
    public FeedPageResponse getLikedPostsByUserId(UUID userId, LocalDateTime lastCreatedAt, int size) {
        if (size <= 0)
            size = 10;

        Pageable pageable = PageRequest.of(0, size);
        List<Post> posts = (lastCreatedAt == null)
                ? postRepository.findLikedPostsByUserId(userId, pageable).getContent()
                : postRepository.findLikedPostsAfterByUserId(userId, lastCreatedAt, pageable);

        List<UUID> postIds = posts.stream().map(Post::getId).collect(Collectors.toList());

        Map<UUID, Integer> likesCountMap = likeRepository.countByPostIds(postIds).stream()
                .collect(Collectors.toMap(arr -> (UUID) arr[0], arr -> ((Long) arr[1]).intValue()));

        Map<UUID, Integer> commentsCountMap = commentRepository.countByPostIds(postIds).stream()
                .collect(Collectors.toMap(arr -> (UUID) arr[0], arr -> ((Long) arr[1]).intValue()));

        Set<UUID> likedPostIds = new HashSet<>(likeRepository.findLikedPostIdsByUserId(userId, postIds));

        List<FeedResponse> feedResponses = posts.stream()
                .map(post -> entityToDto.convertToFeedResponse(post, post.getMedia(), post.getCategories(),
                        userId, likesCountMap.getOrDefault(post.getId(), 0),
                        commentsCountMap.getOrDefault(post.getId(), 0), likedPostIds.contains(post.getId()), false))
                .collect(Collectors.toList());

        return new FeedPageResponse(feedResponses, posts.size(), 0, size, 1, posts.size() < size);
    }

    @Transactional(readOnly = true)
    public FeedPageResponse getBookmarkedPostsByUserId(UUID userId, LocalDateTime lastCreatedAt, int size) {
        if (size <= 0)
            size = 10;

        Pageable pageable = PageRequest.of(0, size);
        List<Post> posts = (lastCreatedAt == null)
                ? postRepository.findBookmarkedPostsByUserId(userId, pageable).getContent()
                : postRepository.findBookmarkedPostsAfterByUserId(userId, lastCreatedAt, pageable);

        List<UUID> postIds = posts.stream().map(Post::getId).collect(Collectors.toList());

        Map<UUID, Integer> likesCountMap = likeRepository.countByPostIds(postIds).stream()
                .collect(Collectors.toMap(arr -> (UUID) arr[0], arr -> ((Long) arr[1]).intValue()));

        Map<UUID, Integer> commentsCountMap = commentRepository.countByPostIds(postIds).stream()
                .collect(Collectors.toMap(arr -> (UUID) arr[0], arr -> ((Long) arr[1]).intValue()));

        Set<UUID> bookmarkedPostIds = new HashSet<>(
                bookmarkRepository.findBookmarkedPostIdsByUserId(userId, postIds));

        List<FeedResponse> feedResponses = posts.stream()
                .map(post -> entityToDto.convertToFeedResponse(post, post.getMedia(), post.getCategories(),
                        userId, likesCountMap.getOrDefault(post.getId(), 0),
                        commentsCountMap.getOrDefault(post.getId(), 0), false,
                        bookmarkedPostIds.contains(post.getId())))
                .collect(Collectors.toList());

        return new FeedPageResponse(feedResponses, posts.size(), 0, size, 1, posts.size() < size);
    }

    @Cacheable(value = "posts", key = "#postId")
    @Transactional(readOnly = true)
    public Post findPostById(UUID postId) {
        return postRepository.findById(postId)
                .orElseThrow(() -> new NotFoundException("Post not found"));
    }

    @Transactional(rollbackFor = Exception.class)
    public String deletePostsByAuthorId(UUID authorId) {
        postRepository.deletePostsByAuthorId(authorId, Status.HIDDEN);
        return "OK";
    }
}
