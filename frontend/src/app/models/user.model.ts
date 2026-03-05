export interface User {
  id: string;
  username: string;
  firstname: string;
  lastname: string;
  email: string;
  avatar: string;
  cover: string;
  role: string;
  status: string;
  bio: string;
  postsCount: number;
  following: boolean;
  me: boolean;
  followersCount: number;
  followingCount: number;
  createdAt: string;
}

export interface Author {
  id: string;
  username: string;
  firstname: string;
  lastname: string;
  avatar: string;
  role: string;
  status: string;
}
