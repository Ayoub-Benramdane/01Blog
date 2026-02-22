import { Author } from "./user.model";

export interface Comment {
  id: number;
  content: string;
  author: Author;
  post_id: string;
  isLiked: boolean;
  likesCount: number;
  createdAt: string;
}