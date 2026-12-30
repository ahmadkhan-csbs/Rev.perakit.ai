// @rev/db — optional DB save (silently skips if DATABASE_URL not set)
export interface SessionData {
  role?: string;
  jobDescription?: string;
  instructions?: string;
  startedAt: Date;
  endedAt: Date;
  billedSeconds: number;
  transcript: { speaker: string; text: string }[];
  notes?: unknown;
}

export async function saveSessionToDb(data: SessionData): Promise<boolean> {
  if (!process.env.DATABASE_URL) return false;
  try {
    // The generated Prisma client is supplied by deployments with a database.
    const clientModule = "@prisma/client";
    const { PrismaClient } = await import(clientModule);
    const prisma = new PrismaClient();
    try {
      await prisma.session.create({
        data: {
          ...data,
          transcript: JSON.stringify(data.transcript),
          notes: JSON.stringify(data.notes),
        },
      });
    } finally {
      await prisma.$disconnect();
    }
    return true;
  } catch {
    return false;
  }
}
