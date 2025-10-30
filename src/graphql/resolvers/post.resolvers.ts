import { GraphQLError } from "graphql";
import { postService } from "../../services/post.service";
import { requireAuth } from "../../utils/requireAuth";
import { Context } from "../../utils/context";

export const postResolvers = {
  Query: {
    posts: async (
      _: any,
      {
        filter,
        limit = 10,
        offset = 0,
      }: {
        filter?: { published?: boolean; authorId?: string };
        limit?: number;
        offset?: number;
      }
    ) => {
      try {
        const where: any = {};
        if (filter?.published !== undefined) {
          where.published = filter.published;
        }
        if (filter?.authorId) {
          where.authorId = filter.authorId;
        }

        const [posts, total] = await Promise.all([
          postService.getAllPostsWithPagination(where, limit, offset),
          postService.getPostsCount(where),
        ]);

        return {
          posts,
          total,
          hasMore: offset + posts.length < total,
        };
      } catch (error) {
        throw new GraphQLError("Failed to fetch posts", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    post: async (_: any, { id }: { id: string }) => {
      try {
        const post = await postService.getPostById(id);
        if (!post) {
          throw new GraphQLError("Post not found", {
            extensions: { code: "NOT_FOUND", postId: id },
          });
        }
        return post;
      } catch (error) {
        if (error instanceof GraphQLError) throw error;
        throw new GraphQLError("Failed to fetch post", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    postsByUser: async (_: any, { userId }: { userId: string }) => {
      try {
        return await postService.getPostsByUserId(userId);
      } catch (error) {
        throw new GraphQLError("Failed to fetch user posts", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },
  },

  Mutation: {
    createPost: async (
      _: any,
      {
        input,
      }: {
        input: {
          title: string;
          content: string;
          authorId: string;
          published?: boolean;
        };
      },
      context: Context
    ) => {
      try {
        // Require authentication
        const authUser = requireAuth(context);
        const { title, content, authorId, published } = input;

        // Authorization: User can only create posts for themselves
        if (authUser.userId !== authorId) {
          throw new GraphQLError("You can only create posts for yourself", {
            extensions: { code: "FORBIDDEN" },
          });
        }

        // Validation
        if (!title || title.trim().length === 0) {
          throw new GraphQLError("Title cannot be empty", {
            extensions: { code: "BAD_USER_INPUT", field: "title" },
          });
        }

        if (!content || content.trim().length === 0) {
          throw new GraphQLError("Content cannot be empty", {
            extensions: { code: "BAD_USER_INPUT", field: "content" },
          });
        }

        if (title.length > 200) {
          throw new GraphQLError("Title is too long (max 200 characters)", {
            extensions: { code: "BAD_USER_INPUT", field: "title" },
          });
        }

        return await postService.createPost(
          title,
          content,
          authorId,
          published
        );
      } catch (error: any) {
        if (error instanceof GraphQLError) throw error;

        // Handle foreign key constraint (invalid authorId)
        if (error.code === "P2003" || error.code === "P2025") {
          throw new GraphQLError("Author not found", {
            extensions: { code: "BAD_USER_INPUT", field: "authorId" },
          });
        }

        throw new GraphQLError("Failed to create post", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    updatePost: async (
      _: any,
      {
        id,
        input,
      }: {
        id: string;
        input: { title?: string; content?: string; published?: boolean };
      },
      context: Context
    ) => {
      try {
        // Require authentication
        const authUser = requireAuth(context);

        // Check if post exists and user is the author
        const existingPost = await postService.getPostById(id);
        if (!existingPost) {
          throw new GraphQLError("Post not found", {
            extensions: { code: "NOT_FOUND", postId: id },
          });
        }

        // Authorization: User can only update their own posts
        if (existingPost.authorId !== authUser.userId) {
          throw new GraphQLError("You can only update your own posts", {
            extensions: { code: "FORBIDDEN" },
          });
        }

        const { title, content, published } = input;

        // Validation
        if (title !== undefined && title.trim().length === 0) {
          throw new GraphQLError("Title cannot be empty", {
            extensions: { code: "BAD_USER_INPUT", field: "title" },
          });
        }

        if (content !== undefined && content.trim().length === 0) {
          throw new GraphQLError("Content cannot be empty", {
            extensions: { code: "BAD_USER_INPUT", field: "content" },
          });
        }

        if (title && title.length > 200) {
          throw new GraphQLError("Title is too long (max 200 characters)", {
            extensions: { code: "BAD_USER_INPUT", field: "title" },
          });
        }

        const post = await postService.updatePost(
          id,
          title,
          content,
          published
        );
        if (!post) {
          throw new GraphQLError("Post not found", {
            extensions: { code: "NOT_FOUND", postId: id },
          });
        }
        return post;
      } catch (error) {
        if (error instanceof GraphQLError) throw error;
        throw new GraphQLError("Failed to update post", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    deletePost: async (_: any, { id }: { id: string }, context: Context) => {
      try {
        // Require authentication
        const authUser = requireAuth(context);

        // Check if post exists and user is the author
        const existingPost = await postService.getPostById(id);
        if (!existingPost) {
          throw new GraphQLError("Post not found", {
            extensions: { code: "NOT_FOUND", postId: id },
          });
        }

        // Authorization: User can only delete their own posts
        if (existingPost.authorId !== authUser.userId) {
          throw new GraphQLError("You can only delete your own posts", {
            extensions: { code: "FORBIDDEN" },
          });
        }

        const post = await postService.deletePost(id);
        if (!post) {
          throw new GraphQLError("Post not found", {
            extensions: { code: "NOT_FOUND", postId: id },
          });
        }
        return post;
      } catch (error) {
        if (error instanceof GraphQLError) throw error;
        throw new GraphQLError("Failed to delete post", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },
  },

  // Add this new field resolver for Post.author
  Post: {
    author: async (parent: any, _: any, context: Context) => {
      // If author is already loaded (from include), return it
      if (parent.author) {
        return parent.author;
      }
      // Otherwise use DataLoader to batch fetch
      return await context.loaders.userLoader.load(parent.authorId);
    },
  },

  // Field resolvers for relationships
  User: {
    posts: async (parent: any, __: any, context: Context) => {
      try {
        // return await postService.getPostsByUserId(parent.id);
        return await context.loaders.postsByAuthorLoader.load(parent.id);
      } catch (error) {
        throw new GraphQLError("Failed to fetch user posts", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },
  },
};
