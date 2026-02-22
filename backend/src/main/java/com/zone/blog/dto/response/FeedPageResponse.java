package com.zone.blog.dto.response;

import java.util.List;

import lombok.Data;

@Data
public class FeedPageResponse {
    private List<FeedResponse> content;
    private long totalElements;
    private int page;
    private int size;
    private int totalPages;
    private boolean last;

    public FeedPageResponse() {
    }

    public FeedPageResponse(List<FeedResponse> content, long totalElements, int page, int size, int totalPages, boolean last) {
        this.content = content;
        this.totalElements = totalElements;
        this.page = page;
        this.size = size;
        this.totalPages = totalPages;
        this.last = last;
    }
}
