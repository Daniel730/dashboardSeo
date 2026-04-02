import prisma from './prisma';

export const DEMO_EMAIL = 'demo@dashboardseo.local';

/**
 * Returns the demo user's UUID. Returns null if the seed hasn't been run yet.
 * All routes use this instead of the hardcoded 'placeholder-user-id' string.
 */
export async function getDemoUserId(): Promise<string | null> {
  const user = await prisma.user.findFirst({
    where: { email: DEMO_EMAIL },
    select: { id: true },
  });
  return user?.id ?? null;
}
