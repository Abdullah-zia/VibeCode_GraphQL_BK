import { GraphQLError } from "graphql";
import { userService } from "../../services/user.service";
import { Context } from "../../utils/context";
import { requireAuth } from "../../utils/requireAuth";

export const userResolvers = {
  Query: {
    users: async () => {
      try {
        return await userService.getAllUsers();
      } catch (error) {
        throw new GraphQLError("Failed to fetch users", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    user: async (_: any, { id }: { id: string }) => {
      try {
        const user = await userService.getUserById(id);
        if (!user) {
          throw new GraphQLError("User not found", {
            extensions: { code: "NOT_FOUND" },
          });
        }
        return user;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to fetch user", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    me: async (_: any, __: any, context: Context) => {
      try {
        const authUser = requireAuth(context);
        const user = await userService.getUserById(authUser.userId);

        if (!user) {
          throw new GraphQLError("User not found", {
            extensions: { code: "NOT_FOUND" },
          });
        }

        return user;
      } catch (error) {
        if (error instanceof GraphQLError) throw error;
        throw new GraphQLError("Failed to fetch current user", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },
  },

  Mutation: {
    createUser: async (
      _: any,
      { input }: { input: { email: string; name?: string } }
    ) => {
      try {
        const { email, name } = input;
        // Basic email validation
        if (!email || !email.includes("@")) {
          throw new GraphQLError("Invalid email address", {
            extensions: { code: "BAD_USER_INPUT", field: "email" },
          });
        }
        return await userService.createUser(email, name);
      } catch (error: any) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        // Handle Prisma unique constraint error
        if (error.code === "P2002") {
          throw new GraphQLError("Email already in use", {
            extensions: { code: "BAD_USER_INPUT", field: "email" },
          });
        }
        throw new GraphQLError("Failed to create user", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    updateUser: async (
      _: any,
      { id, input }: { id: string; input: { email?: string; name?: string } },
      context: Context
    ) => {
      try {
        // Require authentication
        const authUser = requireAuth(context);

        // Authorization: Users can only update their own profile
        if (authUser.userId !== id) {
          throw new GraphQLError("You can only update your own profile", {
            extensions: { code: "FORBIDDEN" },
          });
        }

        const { email, name } = input;
        if (email && !email.includes("@")) {
          throw new GraphQLError("Invalid email address", {
            extensions: { code: "BAD_USER_INPUT", field: "email" },
          });
        }
        const user = await userService.updateUser(id, email, name);
        if (!user) {
          throw new GraphQLError("User not found", {
            extensions: { code: "NOT_FOUND" },
          });
        }
        return user;
      } catch (error: any) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        if (error.code === "P2002") {
          throw new GraphQLError("Email already exists", {
            extensions: { code: "BAD_USER_INPUT", field: "email" },
          });
        }
        throw new GraphQLError("Failed to update user", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    deleteUser: async (_: any, { id }: { id: string }, context: Context) => {
      try {
        // Require authentication
        const authUser = requireAuth(context);

        // Authorization: Users can only delete their own profile
        if (authUser.userId !== id) {
          throw new GraphQLError("You can only delete your own profile", {
            extensions: { code: "FORBIDDEN" },
          });
        }

        const user = await userService.deleteUser(id);
        if (!user) {
          throw new GraphQLError("User not found", {
            extensions: { code: "NOT_FOUND" },
          });
        }
        return user;
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error;
        }
        throw new GraphQLError("Failed to delete user", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },
  },
};
