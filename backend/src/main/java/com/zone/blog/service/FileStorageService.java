package com.zone.blog.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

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
            "image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif");

    private static final Set<String> ALLOWED_VIDEO_TYPES = Set.of(
            "video/mp4", "video/webm");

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

        if (file == null || file.isEmpty()) {
            throw new BadRequestException("File is empty");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new BadRequestException("File exceeds maximum allowed size");
        }

        String contentType = file.getContentType();
        if (contentType == null) {
            throw new BadRequestException("Invalid file type");
        }

        // Validation by type
        switch (type.toLowerCase()) {
            case "avatar", "cover", "post" -> {
                if (ALLOWED_IMAGE_TYPES.contains(contentType)) break;
                if ("post".equalsIgnoreCase(type) && ALLOWED_VIDEO_TYPES.contains(contentType)) break;
                throw new BadRequestException("Unsupported file type");
            }
            default -> throw new BadRequestException("Invalid upload category");
        }

        try {
            String extension = getSafeExtension(file.getOriginalFilename());
            String newFileName = UUID.randomUUID().toString() + "." + extension;

            Path targetLocation = switch (type.toLowerCase()) {
                case "cover" -> coverStorageLocation.resolve(newFileName);
                case "post" -> ALLOWED_VIDEO_TYPES.contains(contentType)
                        ? postVideoStorageLocation.resolve(newFileName)
                        : postImageStorageLocation.resolve(newFileName);
                default -> avatarStorageLocation.resolve(newFileName);
            };

            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            return newFileName;

        } catch (IOException e) {
            throw new com.zone.blog.exception.StorageException("FILE_STORE_ERROR", "Could not store file", e);
        }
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
