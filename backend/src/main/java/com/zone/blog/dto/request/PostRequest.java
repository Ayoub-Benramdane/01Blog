package com.zone.blog.dto.request;

import java.util.List;
import java.util.UUID;

import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PostRequest {
    private UUID id;
    @NotBlank(message = "author required") @Size(max = 20, message = "author must be at most 20 characters") private String author;
    @NotBlank(message = "title required") @Size(min = 5, max = 100, message="title must be between 5 and 100 characters") private String title;
    @NotBlank(message = "content required") @Size(min = 20, max = 5000, message="content must be between 20 and 5000 characters") private String content;
    private String[] existingMediaPaths;
    private List<Long> categories;
    private List<MultipartFile> media;

}
