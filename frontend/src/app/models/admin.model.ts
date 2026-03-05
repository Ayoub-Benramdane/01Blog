import { Author } from "./user.model";

export interface AdminDashboardStats {
  totalUsers: number;
  newUsers: number;
  totalPosts: number;
  newPosts: number;
  pendingReports: number;
  bannedUsers: number;
  bannedUsersPercent: number;
  deletedUsers: number;
  deletedUsersPercent: number;
}

export interface AdminDashboardReport {
  id: number;
  reporter: Author;
  reportedUser: Author;
  reason: string;
  status: 'PENDING' | 'RESOLVED' | string;
  createdAt: string;
  postId: string;
}