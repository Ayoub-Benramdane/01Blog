package com.zone.blog.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileStorageService {

    private final Path avatarStorageLocation;
    private final Path coverStorageLocation;
    private final Path postStorageLocation;

    public FileStorageService() {
        this.avatarStorageLocation = Paths.get("../frontend/public/avatars").toAbsolutePath().normalize();
        this.coverStorageLocation = Paths.get("../frontend/public/covers").toAbsolutePath().normalize();
        this.postStorageLocation = Paths.get("../frontend/public/posts").toAbsolutePath().normalize();

        try {
            Files.createDirectories(this.avatarStorageLocation);
            Files.createDirectories(this.coverStorageLocation);
            Files.createDirectories(this.postStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("Could not create the directory where the uploaded files will be stored.", ex);
        }
    }

    public String storeFile(MultipartFile file, String type) {
        String fileName = StringUtils.cleanPath(file.getOriginalFilename());
        
        try {
            if (fileName.contains("..")) {
                throw new RuntimeException("Invalid file path: " + fileName);
            }

            String fileExtension = "";
            if (fileName.contains(".")) {
                fileExtension = fileName.substring(fileName.lastIndexOf("."));
            }

            String newFileName = UUID.randomUUID().toString() + fileExtension;

            Path targetLocation;
            switch (type.toLowerCase()) {
                case "cover":
                    targetLocation = this.coverStorageLocation.resolve(newFileName);
                    break;
                case "post":
                    targetLocation = this.postStorageLocation.resolve(newFileName);
                    break;
                default:
                    targetLocation = this.avatarStorageLocation.resolve(newFileName);
            }

            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            return newFileName;
        } catch (IOException ex) {
            throw new RuntimeException("Could not store file " + fileName + ". Please try again!", ex);
        }
    }
}
