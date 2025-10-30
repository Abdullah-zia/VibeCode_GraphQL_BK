import DataLoader from "dataloader";
import { prisma } from "../config/database";

// Batch function for loading users by IDs
const batchUsers = async (userIds: readonly string[]) => {
  console.log("🔄 Batching user queries:", userIds.length, "users");

  const users = await prisma.user.findMany({
    where: {
      id: { in: [...userIds] },
    },
  });

  // Create a map for O(1) lookups
  const userMap = new Map(users.map((user) => [user.id, user]));

  // Return users in the same order as requested IDs
  return userIds.map((id) => userMap.get(id) || null);
};

// Batch function for loading posts by author IDs
const batchPostsByAuthorId = async (authorIds: readonly string[]) => {
  console.log("🔄 Batching posts queries:", authorIds.length, "authors");

  const posts = await prisma.post.findMany({
    where: {
      authorId: { in: [...authorIds] },
    },
    include: { author: true },
  });

  // Group posts by authorId
  const postsByAuthorId = new Map<string, typeof posts>();
  for (const authorId of authorIds) {
    postsByAuthorId.set(authorId, []);
  }

  for (const post of posts) {
    const authorPosts = postsByAuthorId.get(post.authorId);
    if (authorPosts) {
      authorPosts.push(post);
    }
  }

  // Return posts arrays in the same order as requested author IDs
  return authorIds.map((id) => postsByAuthorId.get(id) || []);
};

// Factory function to create fresh loaders for each request
export const createLoaders = () => ({
  userLoader: new DataLoader(batchUsers),
  postsByAuthorLoader: new DataLoader(batchPostsByAuthorId),
});

export type Loaders = ReturnType<typeof createLoaders>;
