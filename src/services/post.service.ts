import { prisma } from "../config/database";

export class PostService {
  // Get all posts
  async getAllPosts() {
    return await prisma.post.findMany({
      include: { author: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async getAllPostsWithPagination(where: any, limit: number, offset: number) {
    return await prisma.post.findMany({
      where,
      include: { author: true },
      orderBy: { createdAt: "desc" },
      skip: offset,
      take: limit,
    });
  }

  async getPostsCount(where: any) {
    return await prisma.post.count({ where });
  }

  // Get a single post by ID
  async getPostById(id: string) {
    return await prisma.post.findUnique({
      where: { id },
      include: { author: true },
    });
  }

  // Get posts by user ID
  async getPostsByUserId(userId: string) {
    return await prisma.post.findMany({
      where: { authorId: userId },
      include: { author: true },
      orderBy: { createdAt: "desc" },
    });
  }

  // Create a new post
  async createPost(
    title: string,
    content: string,
    authorId: string,
    published?: boolean
  ) {
    return await prisma.post.create({
      data: {
        title,
        content,
        authorId,
        published: published ?? false,
      },
      include: { author: true },
    });
  }

  // Update a post
  async updatePost(
    id: string,
    title?: string,
    content?: string,
    published?: boolean
  ) {
    return await prisma.post.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(content && { content }),
        ...(published !== undefined && { published }),
      },
      include: { author: true },
    });
  }

  // Delete a post
  async deletePost(id: string) {
    return await prisma.post.delete({
      where: { id },
      include: { author: true },
    });
  }
}

export const postService = new PostService();
