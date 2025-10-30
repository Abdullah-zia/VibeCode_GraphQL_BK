export const postTypeDefs = `#graphql
  type Post {
    id: ID!
    title: String!
    content: String!
    published: Boolean!
    author: User!
    authorId: String!
    createdAt: String!
    updatedAt: String!
  }

  input CreatePostInput {
    title: String!
    content: String!
    authorId: ID!
    published: Boolean
  }

  input UpdatePostInput {
    title: String
    content: String
    published: Boolean
  }

  input PostsFilterInput {
    published: Boolean
    authorId: ID
  }

  extend type User {
    posts: [Post!]!
  }

  extend type Query {
    posts(filter: PostsFilterInput, limit: Int, offset: Int): PostsResponse!
    post(id: ID!): Post
    postsByUser(userId: ID!): [Post!]!
  }

  extend type Mutation {
    createPost(input: CreatePostInput!): Post!
    updatePost(id: ID!, input: UpdatePostInput!): Post
    deletePost(id: ID!): Post
  }

  type PostsResponse {
    posts: [Post!]!
    total: Int!
    hasMore: Boolean!
  }
`;
