package com.zone.blog.dto.response.admin;

public record AdminDashboardStatsResponse(
                long totalUsers,
                long newUsers,
                long totalPosts,
                long newPosts,
                long pendingReports,
                long bannedUsers,
                double bannedUsersPercent,
                long deletedUsers,
                double deletedUsersPercent) {
}
