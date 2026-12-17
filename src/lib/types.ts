export interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

export interface Comment {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
}

export interface PostsPage {
  posts: Post[];
  total: number;
}

export interface SubmittedComment extends Comment {
  clientId: string;
  createdAt: string;
}
