import { describe, it, expect, vi, beforeEach } from 'vitest';
import { signUp } from '@/services/auth';
import prisma from '@/lib/prisma';

vi.mock('@/lib/prisma', () => ({
  default: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

describe('Auth Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('signUp', () => {
    it('should create a new user if they do not exist', async () => {
      const email = 'test@example.com';
      const name = 'Test User';

      (prisma.user.findUnique as any).mockResolvedValue(null);
      (prisma.user.create as any).mockResolvedValue({
        id: 'user-id',
        email,
        name,
        subscriptionStatus: 'FREE',
      });

      const user = await signUp(email, name);

      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { email } });
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: { email, name, subscriptionStatus: 'FREE' },
      });
      expect(user).toEqual({
        id: 'user-id',
        email,
        name,
        subscriptionStatus: 'FREE',
      });
    });

    it('should throw an error if user already exists', async () => {
      const email = 'existing@example.com';
      const name = 'Existing User';

      (prisma.user.findUnique as any).mockResolvedValue({ id: 'existing-id', email });

      await expect(signUp(email, name)).rejects.toThrow('User already exists');
      expect(prisma.user.create).not.toHaveBeenCalled();
    });
  });
});
