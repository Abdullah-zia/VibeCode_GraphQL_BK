import { JWTPayload, verifyToken } from "./auth";
import { createLoaders, Loaders } from "./loaders";

export interface Context {
  user?: JWTPayload | null;
  loaders: Loaders;
}

export const createContext = ({ req }: { req: any }): Context => {
  // Get token from Authorization header
  const authHeader = req.headers.authorization || "";
  const token = authHeader.replace("Bearer ", "");

  // If no token, return empty context
  if (!token) {
    return { user: null, loaders: createLoaders() }; // Create fresh loaders for each request
  }

  // Verify and decode token
  const user = verifyToken(token);

  return { user, loaders: createLoaders() }; // Create fresh loaders for authenticated request
};
