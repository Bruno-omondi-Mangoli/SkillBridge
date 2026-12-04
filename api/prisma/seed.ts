
import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaClient, Role } from "../generated/prisma/index.js";

const prisma = new PrismaClient();

const categories = [
  {
    name: "Design and Creative",
    slug: "design-creative",
    skills: ["Graphic Design", "Photography"],
  },
  {
    name: "Home Repairs",
    slug: "home-repairs",
    skills: ["Plumbing", "Electrical Repairs"],
  },
  {
    name: "Education and Tutoring",
    slug: "education-tutoring",
    skills: ["Mathematics Tutoring", "English Tutoring"],
  },
  {
    name: "Technology",
    slug: "technology",
    skills: ["Web Development", "Computer Support"],
  },
  {
    name: "Personal Services",
    slug: "personal-services",
    skills: ["Hair Styling", "Beauty Services"],
  },
];

const providers = [
  {
    email: "amina@skillbridge.demo",
    name: "Amina Otieno",
    bio: "Creative designer and photographer helping individuals and small businesses.",
    location: "Nairobi",
    serviceAreas: ["Nairobi", "Kiambu"],
    skills: ["Graphic Design", "Photography"],
    listing: {
      categorySlug: "design-creative",
      title: "Graphic design for small businesses",
      description:
        "Professional posters, flyers and social media designs for local businesses.",
      price: 1500,
      priceUnit: "per project",
      location: "Nairobi",
    },
  },
  {
    email: "kevin@skillbridge.demo",
    name: "Kevin Mwangi",
    bio: "Patient mathematics tutor supporting learners with school subjects.",
    location: "Nakuru",
    serviceAreas: ["Nakuru", "Naivasha"],
    skills: ["Mathematics Tutoring", "English Tutoring"],
    listing: {
      categorySlug: "education-tutoring",
      title: "Mathematics tutoring for students",
      description:
        "One-to-one mathematics tutoring for students who want extra practice and support.",
      price: 800,
      priceUnit: "per session",
      location: "Nakuru",
    },
  },
];

async function main() {
  const seedPassword = process.env.SEED_ADMIN_PASSWORD;

  if (!seedPassword || seedPassword.length < 12) {
    throw new Error(
      "SEED_ADMIN_PASSWORD must be set in api/.env and contain at least 12 characters.",
    );
  }

  const passwordHash = await bcrypt.hash(seedPassword, 12);

  console.log("Creating categories and skills...");

  for (const categoryData of categories) {
    const category = await prisma.category.upsert({
      where: { slug: categoryData.slug },
      update: { name: categoryData.name },
      create: {
        name: categoryData.name,
        slug: categoryData.slug,
      },
    });

    for (const skillName of categoryData.skills) {
      await prisma.skill.upsert({
        where: { name: skillName },
        update: { categoryId: category.id },
        create: {
          name: skillName,
          categoryId: category.id,
        },
      });
    }
  }

  console.log("Creating admin account...");

  await prisma.user.upsert({
    where: { email: "admin@skillbridge.demo" },
    update: {
      name: "SkillBridge Admin",
      password: passwordHash,
      role: Role.ADMIN,
    },
    create: {
      email: "admin@skillbridge.demo",
      name: "SkillBridge Admin",
      password: passwordHash,
      role: Role.ADMIN,
    },
  });

  console.log("Creating sample provider accounts and profiles...");

  for (const providerData of providers) {
    const provider = await prisma.user.upsert({
      where: { email: providerData.email },
      update: {
        name: providerData.name,
        password: passwordHash,
        role: Role.PROVIDER,
      },
      create: {
        email: providerData.email,
        name: providerData.name,
        password: passwordHash,
        role: Role.PROVIDER,
      },
    });

    const profile = await prisma.providerProfile.upsert({
      where: { userId: provider.id },
      update: {
        bio: providerData.bio,
        location: providerData.location,
        serviceAreas: providerData.serviceAreas,
      },
      create: {
        userId: provider.id,
        bio: providerData.bio,
        location: providerData.location,
        serviceAreas: providerData.serviceAreas,
        portfolioUrls: [],
      },
    });

    for (const skillName of providerData.skills) {
      const skill = await prisma.skill.findUniqueOrThrow({
        where: { name: skillName },
      });

      await prisma.providerSkill.upsert({
        where: {
          providerProfileId_skillId: {
            providerProfileId: profile.id,
            skillId: skill.id,
          },
        },
        update: {
          yearsExperience: 2,
        },
        create: {
          providerProfileId: profile.id,
          skillId: skill.id,
          yearsExperience: 2,
        },
      });
    }

    const category = await prisma.category.findUniqueOrThrow({
      where: { slug: providerData.listing.categorySlug },
    });

    const existingListing = await prisma.serviceListing.findFirst({
      where: {
        providerId: provider.id,
        title: providerData.listing.title,
      },
    });

    if (!existingListing) {
      await prisma.serviceListing.create({
        data: {
          providerId: provider.id,
          categoryId: category.id,
          title: providerData.listing.title,
          description: providerData.listing.description,
          price: providerData.listing.price,
          priceUnit: providerData.listing.priceUnit,
          location: providerData.listing.location,
        },
      });
    }
  }

  console.log("SkillBridge seed completed successfully.");
  console.log("Admin email: admin@skillbridge.demo");
  console.log("Provider emails:");
  console.log("  amina@skillbridge.demo");
  console.log("  kevin@skillbridge.demo");
  console.log("All three demo accounts use your private SEED_ADMIN_PASSWORD.");
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
