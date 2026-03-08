package com.zone.blog.service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

import org.apache.tika.Tika;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.zone.blog.exception.BadRequestException;

@Service
public class FileStorageService {

    private final Path avatarStorageLocation;
    private final Path coverStorageLocation;
    private final Path postImageStorageLocation;
    private final Path postVideoStorageLocation;

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024;

    private static final Set<String> ALLOWED_IMAGE_TYPES = Set.of(
            "image/svg+xml", "image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif");

    private static final Set<String> ALLOWED_VIDEO_TYPES = Set.of(
            "video/mp4", "video/webm");

    private static final Tika TIKA = new Tika();

    public enum StoredMediaType {
        IMAGE,
        VIDEO
    }

    public record StoredFile(String fileName, StoredMediaType mediaType, String mimeType) {}

    public FileStorageService(@Value("${file.upload-dir}") String uploadDir) {
        Path baseLocation = Path.of(uploadDir).toAbsolutePath().normalize();

        this.avatarStorageLocation = baseLocation.resolve("avatars");
        this.coverStorageLocation = baseLocation.resolve("covers");
        this.postImageStorageLocation = baseLocation.resolve("posts/images");
        this.postVideoStorageLocation = baseLocation.resolve("posts/videos");

        try {
            Files.createDirectories(this.avatarStorageLocation);
            Files.createDirectories(this.coverStorageLocation);
        
            Files.createDirectories(this.postImageStorageLocation);
            Files.createDirectories(this.postVideoStorageLocation);
        } catch (IOException e) {
            throw new com.zone.blog.exception.StorageException("FILE_STORAGE_INIT_ERROR", "Could not create storage directories", e);
        }
    }

    public String storeFile(MultipartFile file, String type) {
        return storeFileWithMetadata(file, type).fileName();
    }

    public StoredFile storeFileWithMetadata(MultipartFile file, String type) {

        if (file == null || file.isEmpty()) {
            throw new BadRequestException("File is empty");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new BadRequestException("File exceeds maximum allowed size");
        }

        String detectedType = detectMimeType(file);
        StoredMediaType mediaType = resolveMediaType(type, detectedType);

        try {
            String extension = resolveExtension(file.getOriginalFilename(), detectedType);
            String newFileName = UUID.randomUUID().toString() + "." + extension;

            Path targetLocation = switch (type.toLowerCase()) {
                case "cover" -> coverStorageLocation.resolve(newFileName);
                case "post" -> mediaType == StoredMediaType.VIDEO
                        ? postVideoStorageLocation.resolve(newFileName)
                        : postImageStorageLocation.resolve(newFileName);
                default -> avatarStorageLocation.resolve(newFileName);
            };

            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            return new StoredFile(newFileName, mediaType, detectedType);

        } catch (IOException e) {
            throw new com.zone.blog.exception.StorageException("FILE_STORE_ERROR", "Could not store file", e);
        }
    }

    private String detectMimeType(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream()) {
            String detected = TIKA.detect(inputStream, file.getOriginalFilename());
            if (detected == null || "application/octet-stream".equalsIgnoreCase(detected)) {
                throw new BadRequestException("Unsupported file type");
            }
            return detected;
        } catch (IOException e) {
            throw new com.zone.blog.exception.StorageException("FILE_TYPE_DETECTION_ERROR",
                    "Could not detect file type", e);
        }
    }

    private StoredMediaType resolveMediaType(String type, String contentType) {
        return switch (type.toLowerCase()) {
            case "avatar", "cover" -> {
                if (!ALLOWED_IMAGE_TYPES.contains(contentType)) {
                    throw new BadRequestException("Unsupported file type");
                }
                yield StoredMediaType.IMAGE;
            }
            case "post" -> {
                if (ALLOWED_IMAGE_TYPES.contains(contentType)) {
                    yield StoredMediaType.IMAGE;
                }
                if (ALLOWED_VIDEO_TYPES.contains(contentType)) {
                    yield StoredMediaType.VIDEO;
                }
                throw new BadRequestException("Unsupported file type");
            }
            default -> throw new BadRequestException("Invalid upload category");
        };
    }

    private String resolveExtension(String originalFilename, String detectedType) {
        return switch (detectedType.toLowerCase()) {
            case "image/jpeg", "image/jpg" -> "jpg";
            case "image/png" -> "png";
            case "image/webp" -> "webp";
            case "image/gif" -> "gif";
            case "image/svg+xml" -> "svg";
            case "video/mp4" -> "mp4";
            case "video/webm" -> "webm";
            default -> getSafeExtension(originalFilename);
        };
    }

    private String getSafeExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            throw new BadRequestException("Invalid file name");
        }
        String ext = filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();

        // Only allow letters and numbers in extension
        if (!ext.matches("^[a-z0-9]+$")) {
            throw new BadRequestException("Invalid file extension");
        }
        return ext;
    }
}
