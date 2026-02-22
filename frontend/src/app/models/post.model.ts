import { Category } from "./category.model";
import { Media } from "./media.model";
import { Comment } from "./comment.model";
import { Author } from "./user.model";

export interface Post {
  id: string;
  title: string;
  content: string;
  status: string;
  author: Author;
  categories: Array<Category>;
  createdAt: string;
  comments: Array<Comment>;
  likesCount: number;
  commentsCount: number;
  viewsCount: number;
  media: Array<Media>;
  isBookmarked: boolean;
  isLiked: boolean;
  isCommented: boolean;
  isUpdated: boolean;
}


export interface FeedResponse {
  content: Post[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
} 