import { UnauthorizedException } from '@nestjs/common';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const password = 'Correct-Horse-1';
  let passwordHash: string;
  let prisma: { user: { findUnique: jest.Mock } };
  let jwt: { signAsync: jest.Mock };
  let service: AuthService;

  beforeAll(async () => {
    passwordHash = await bcrypt.hash(password, 4); // low cost keeps the test fast
  });

  beforeEach(() => {
    prisma = { user: { findUnique: jest.fn() } };
    jwt = { signAsync: jest.fn().mockResolvedValue('signed.jwt.token') };
    service = new AuthService(prisma as any, jwt as any);
  });

  it('returns a token and the public user details for correct credentials', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'admin@fixit.com',
      passwordHash,
      role: Role.ADMIN,
    });

    const result = await service.login({ email: 'admin@fixit.com', password });

    expect(jwt.signAsync).toHaveBeenCalledWith({
      sub: 1,
      email: 'admin@fixit.com',
      role: Role.ADMIN,
    });
    expect(result).toEqual({
      token: 'signed.jwt.token',
      user: { id: 1, email: 'admin@fixit.com', role: Role.ADMIN },
    });
  });

  it('never returns the password hash', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'admin@fixit.com',
      passwordHash,
      role: Role.ADMIN,
    });

    const result = await service.login({ email: 'admin@fixit.com', password });

    expect(JSON.stringify(result)).not.toContain(passwordHash);
  });

  it('rejects a wrong password', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'admin@fixit.com',
      passwordHash,
      role: Role.ADMIN,
    });

    await expect(
      service.login({ email: 'admin@fixit.com', password: 'wrong-password' }),
    ).rejects.toThrow(UnauthorizedException);
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('gives the same error for an unknown email, so attackers cannot tell which part failed', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    const attempt = service.login({ email: 'nobody@fixit.com', password });

    await expect(attempt).rejects.toThrow(new UnauthorizedException('Invalid email or password'));
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });
});
