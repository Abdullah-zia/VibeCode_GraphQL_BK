import { PrismaClient } from "../src/generated/prisma";
import { hashPassword } from "../src/utils/auth";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // Clear existing data
  await prisma.post.deleteMany({});
  await prisma.user.deleteMany({});
  console.log("🗑️  Cleared existing data");

  // Create 15 test users with passwords
  const usersData = [
    { email: "alice@example.com", name: "Alice Johnson" },
    { email: "bob@example.com", name: "Bob Smith" },
    { email: "charlie@example.com", name: "Charlie Brown" },
    { email: "diana@example.com", name: "Diana Prince" },
    { email: "ethan@example.com", name: "Ethan Hunt" },
    { email: "fiona@example.com", name: "Fiona Green" },
    { email: "george@example.com", name: "George Wilson" },
    { email: "hannah@example.com", name: "Hannah Montana" },
    { email: "ian@example.com", name: "Ian Malcolm" },
    { email: "jessica@example.com", name: "Jessica Jones" },
    { email: "kevin@example.com", name: "Kevin McCallister" },
    { email: "laura@example.com", name: "Laura Palmer" },
    { email: "michael@example.com", name: "Michael Scott" },
    { email: "nancy@example.com", name: "Nancy Drew" },
    { email: "oliver@example.com", name: "Oliver Queen" },
  ];

  // Hash the default password once
  const defaultPassword = await hashPassword("password123");

  const users: Awaited<ReturnType<typeof prisma.user.create>>[] = [];
  for (const userData of usersData) {
    const user = await prisma.user.create({
      data: {
        ...userData,
        password: defaultPassword, // Add password field
      },
    });
    users.push(user);
  }

  console.log(
    `✅ Created ${users.length} users (all passwords: "password123")`
  );

  // Create posts for users
  const postTitles = [
    "Getting Started with GraphQL",
    "10 Tips for Better Code",
    "Understanding TypeScript",
    "MongoDB Best Practices",
    "Prisma ORM Guide",
    "Building REST APIs",
    "JavaScript Async/Await",
    "React Hooks Explained",
    "Node.js Performance",
    "Database Design Patterns",
    "Testing Strategies",
    "Clean Code Principles",
    "API Security Tips",
    "Microservices Architecture",
    "Docker for Beginners",
    "CI/CD Pipelines",
    "Git Workflow",
    "Debugging Techniques",
    "Code Review Best Practices",
    "Scalable Application Design",
  ];

  let postCount = 0;
  for (let i = 0; i < users.length; i++) {
    const user = users[i];
    if (!user) continue;

    const numPosts = Math.floor(Math.random() * 3) + 1;
    for (let j = 0; j < numPosts; j++) {
      const title = postTitles[postCount];
      if (title && postCount < postTitles.length) {
        await prisma.post.create({
          data: {
            title: title,
            content: `This is a detailed article about ${title.toLowerCase()}. It covers various aspects and provides practical examples.`,
            published: Math.random() > 0.3,
            authorId: user.id,
          },
        });
        postCount++;
      }
    }
  }

  console.log(`✅ Created ${postCount} posts`);

  // Display summary
  const allUsers = await prisma.user.findMany({
    include: { posts: true },
  });

  console.log("\n📊 Database Summary:");
  console.log(`   Total Users: ${allUsers.length}`);
  console.log(`   Total Posts: ${postCount}`);
  console.log("\n👥 Users (email / password):");
  allUsers.forEach((user) => {
    console.log(
      `   ${user.email} / password123 - ${user.posts.length} post(s)`
    );
  });
  console.log("\n🔑 All users have password: 'password123'");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
