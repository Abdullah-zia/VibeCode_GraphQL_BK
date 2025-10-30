import { GraphQLError } from "graphql";
import { userService } from "../../services/user.service";
import { hashPassword, comparePassword, generateToken } from "../../utils/auth";

export const authResolvers = {
  Mutation: {
    register: async (
      _: any,
      { input }: { input: { email: string; password: string; name?: string } }
    ) => {
      try {
        const { email, password, name } = input;

        // Validation
        if (!email || !email.includes("@")) {
          throw new GraphQLError("Invalid email address", {
            extensions: { code: "BAD_USER_INPUT", field: "email" },
          });
        }

        if (!password || password.length < 6) {
          throw new GraphQLError("Password must be at least 6 characters", {
            extensions: { code: "BAD_USER_INPUT", field: "password" },
          });
        }

        // Hash password
        const hashedPassword = await hashPassword(password);

        // Create user
        const user = await userService.createUser(email, name, hashedPassword);

        // Generate token
        const token = generateToken({ userId: user.id, email: user.email });

        return {
          token,
          user,
        };
      } catch (error: any) {
        if (error instanceof GraphQLError) throw error;

        if (error.code === "P2002") {
          throw new GraphQLError("Email already exists", {
            extensions: { code: "BAD_USER_INPUT", field: "email" },
          });
        }

        throw new GraphQLError("Failed to register user", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    login: async (
      _: any,
      { input }: { input: { email: string; password: string } }
    ) => {
      try {
        const { email, password } = input;

        // Find user
        const user = await userService.getUserByEmail(email);
        if (!user) {
          throw new GraphQLError("Invalid email or password", {
            extensions: { code: "UNAUTHENTICATED" },
          });
        }

        // Check password
        const isValidPassword = await comparePassword(password, user.password);
        if (!isValidPassword) {
          throw new GraphQLError("Invalid email or password", {
            extensions: { code: "UNAUTHENTICATED" },
          });
        }

        // Generate token
        const token = generateToken({ userId: user.id, email: user.email });

        return {
          token,
          user,
        };
      } catch (error) {
        if (error instanceof GraphQLError) throw error;
        throw new GraphQLError("Failed to login", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },
  },
};
