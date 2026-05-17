import { PrismaClient, Sphere, UserRole, SubscriptionTier } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("password123", 10);

  const student1 = await prisma.user.upsert({
    where: { email: "student1@example.com" },
    update: {},
    create: {
      email: "student1@example.com",
      name: "Алексей Студент",
      passwordHash: password,
      role: UserRole.STUDENT,
      balance: 200,
      totalPoints: 600,
      streakDays: 3,
      interests: ["RIDETECH", "FINTECH"],
      level: "Middle",
      lastActivityDate: new Date(),
    },
  });

  const student2 = await prisma.user.upsert({
    where: { email: "student2@example.com" },
    update: {},
    create: {
      email: "student2@example.com",
      name: "Мария Кейс",
      passwordHash: password,
      role: UserRole.STUDENT,
      balance: 150,
      totalPoints: 520,
      streakDays: 1,
      interests: ["EDTECH"],
      level: "Middle",
      lastActivityDate: new Date(),
    },
  });

  const hrUser = await prisma.user.upsert({
    where: { email: "hr@example.com" },
    update: {},
    create: {
      email: "hr@example.com",
      name: "HR Партнёр",
      passwordHash: password,
      role: UserRole.HR,
      balance: 0,
      totalPoints: 0,
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "Админ",
      passwordHash: password,
      role: UserRole.ADMIN,
      balance: 0,
      totalPoints: 0,
    },
  });

  const company = await prisma.company.upsert({
    where: { id: "seed-company-1" },
    update: {},
    create: {
      id: "seed-company-1",
      name: "RideTech Partners",
      hrEmails: ["hr@ridetech.demo", "hr@example.com"],
      subscriptionTier: SubscriptionTier.PRO,
      subscriptionValidUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      sphereFocus: [Sphere.RIDETECH],
    },
  });

  const existingCases = await prisma.case.count();
  if (existingCases === 0) {
    await prisma.case.createMany({
      data: [
      {
        title: "Оптимизация отмен поездок",
        description:
          "Райдтех-сервис теряет LTV из-за отмен после назначения водителя. Предложите продуктовую стратегию.",
        sphere: Sphere.RIDETECH,
        difficulty: 3,
        basePoints: 30,
        templateData: {
          city: "Казань",
          cancelRate: "18%",
          competitor: "FastRide",
        },
        isActive: true,
        companyId: company.id,
      },
      {
        title: "Удержание в EdTech-курсе",
        description:
          "Онлайн-школа видит просадку завершения модуля 2. Соберите гипотезы и план эксперимента.",
        sphere: Sphere.EDTECH,
        difficulty: 4,
        basePoints: 40,
        templateData: {
          courseName: "Data Basics",
          dropoutWeek: 3,
        },
        isActive: true,
      },
      {
        title: "Кредитная воронка FinTech",
        description:
          "Банк хочет снизить отказ на этапе скоринга без роста дефолта. Double Diamond + дерево решений.",
        sphere: Sphere.FINTECH,
        difficulty: 5,
        basePoints: 50,
        templateData: {
          segment: "молодые специалисты",
          currentApproval: "42%",
        },
        isActive: true,
      },
    ],
    });
  }

  console.log("Seed OK:", { student1: student1.email, student2: student2.email, hr: hrUser.email, admin: admin.email });
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
