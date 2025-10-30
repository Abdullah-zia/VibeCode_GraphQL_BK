import { GraphQLError } from "graphql";
import { Context } from "./context";

export const requireAuth = (context: Context) => {
  if (!context.user) {
    throw new GraphQLError("You must be logged in to perform this action", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  }
  return context.user;
};
