import { prisma } from "../config/database";

export class UserService {
  // Get all users
  async getAllUsers() {
    return await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  // Get a single user by ID
  async getUserById(id: string) {
    return await prisma.user.findUnique({
      where: { id },
    });
  }

  // Get user by email (for login)
  async getUserByEmail(email: string) {
    return await prisma.user.findUnique({
      where: { email },
    });
  }

  // Create a new user
  async createUser(email: string, name?: string, password?: string) {
    return await prisma.user.create({
      data: {
        email,
        password: password ?? "",
        ...(name && { name }),
      },
    });
  }

  // Update a user
  async updateUser(id: string, email?: string, name?: string) {
    return await prisma.user.update({
      where: { id },
      data: {
        ...(email && { email }),
        ...(name && { name }),
      },
    });
  }

  // Delete a user
  async deleteUser(id: string) {
    return await prisma.user.delete({
      where: { id },
    });
  }
}

export const userService = new UserService();
