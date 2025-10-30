import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import { typeDefs } from "./graphql/typeDefs";
import { resolvers } from "./graphql/resolvers";
import { Context, createContext } from "./utils/context";

const app = express();
const PORT = process.env.PORT || 4000;

// Create Apollo Server instance
const server = new ApolloServer<Context>({
  typeDefs,
  resolvers,
});

async function startServer() {
  // Start Apollo Server
  await server.start();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // GraphQL endpoint
  app.use(
    "/graphql",
    expressMiddleware(server, {
      context: async ({ req }) => createContext({ req }),
    })
  );

  // Health check endpoint
  app.get("/health", (req, res) => {
    res.json({ status: "ok", message: "Server is running" });
  });

  // Start Express server
  app.listen(PORT, () => {
    console.log(`🚀 Server ready at http://localhost:${PORT}/graphql`);
    console.log(`📊 Health check at http://localhost:${PORT}/health`);
  });
}

startServer().catch((error) => {
  console.error("Error starting server:", error);
  process.exit(1);
});
