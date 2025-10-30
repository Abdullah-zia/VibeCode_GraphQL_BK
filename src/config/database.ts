import { PrismaClient } from "../generated/prisma";

// Singleton pattern to prevent multiple Prisma Client instances
declare global {
  var prisma: PrismaClient | undefined;
}

export const prisma = global.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  global.prisma = prisma;
}
