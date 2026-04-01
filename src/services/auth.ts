import prisma from '@/lib/prisma';

export async function signUp(email: string, name: string) {
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error('User already exists');
  }

  const user = await prisma.user.create({
    data: {
      email,
      name,
      subscriptionStatus: 'FREE',
    },
  });

  return user;
}
