import { userResolvers } from "./user.resolvers";
import { postResolvers } from "./post.resolvers";
import { authResolvers } from "./auth.resolvers";

export const resolvers = {
  Query: {
    ...userResolvers.Query,
    ...postResolvers.Query,
  },
  Mutation: {
    ...userResolvers.Mutation,
    ...postResolvers.Mutation,
    ...authResolvers.Mutation,
  },
  Post: {
    ...postResolvers.Post,
  },
  User: {
    ...postResolvers.User,
  },
};
