package com.zone.blog.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.zone.blog.model.Post;
import com.zone.blog.model.Report;
import com.zone.blog.model.Status;
import com.zone.blog.model.User;

public interface ReportRepository  extends JpaRepository<Report, Long> {
    Report findByPostAndReporter_Id(Post post, UUID reporterId);
    
    Report findByReportedUserAndReporter_Id(User reportedUser, UUID reporterId);

    long countByStatus(Status status);

    java.util.List<Report> findAllByOrderByCreatedAtDesc();

    java.util.List<Report> findByStatusOrderByCreatedAtDesc(Status status);
}
