import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { getAIProvider } from "../src/ai/index.js";
import { memoryText } from "../src/memories/embeddings.js";

const prisma = new PrismaClient();

async function main() {
  const email = "demo@lifereplay.app";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("Seed: demo user already exists, skipping.");
    return;
  }

  const passwordHash = await bcrypt.hash("password123", 10);
  const user = await prisma.user.create({
    data: {
      email,
      displayName: "Demo User",
      passwordHash,
      memberships: {
        create: {
          role: "OWNER",
          space: { create: { name: "Demo User's Memories", isPersonal: true } },
        },
      },
    },
    include: { memberships: true },
  });

  const spaceId = user.memberships[0].spaceId;

  const samples = [
    {
      title: "First day at the beach",
      description: "Built a sandcastle and watched the sunset with the family.",
      occurredAt: new Date("2021-07-04"),
      location: "Santa Monica, CA",
      tags: "family,summer,beach",
    },
    {
      title: "Graduation day",
      description: "Finally walked the stage. So proud of all the late nights.",
      occurredAt: new Date("2022-05-20"),
      location: "Berkeley, CA",
      tags: "milestone,school",
    },
    {
      title: "Hiking trip in the mountains",
      description: "Reached the summit just before noon. The view was unreal.",
      occurredAt: new Date("2023-09-10"),
      location: "Rocky Mountains",
      tags: "adventure,nature,hiking",
    },
  ];

  const ai = getAIProvider();
  for (const s of samples) {
    const memory = await prisma.memory.create({
      data: { ...s, spaceId, createdById: user.id },
    });
    const { model, vector } = await ai.embed(memoryText(memory));
    await prisma.memoryEmbedding.create({
      data: { memoryId: memory.id, model, vector: JSON.stringify(vector) },
    });
  }

  console.log(`Seed: created demo user (${email} / password123) with ${samples.length} memories.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
