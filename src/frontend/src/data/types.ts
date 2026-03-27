export interface User {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarColor: string;
  avatarInitials: string;
  followers: string[];
  following: string[];
  isVerified?: boolean;
}

export interface Post {
  id: string;
  authorId: string;
  content: string;
  imageUrl?: string;
  hashtags: string[];
  likes: string[];
  comments: Comment[];
  createdAt: string;
  shares: number;
}

export interface Comment {
  id: string;
  authorId: string;
  content: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: "like" | "comment" | "follow" | "share";
  fromUserId: string;
  postId?: string;
  read: boolean;
  createdAt: string;
}
