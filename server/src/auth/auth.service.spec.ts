import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const hash = bcrypt.hashSync('Correct-Horse-9!', 4);
  const user = { id: 'u1', name: 'Admin', email: 'a@b.co', role: 'ADMIN', passwordHash: hash };
  const users: any = { findByEmail: jest.fn(), findById: jest.fn(), updatePasswordHash: jest.fn() };
  const jwt: any = { signAsync: jest.fn().mockResolvedValue('token') };
  const svc = new AuthService(users, jwt);

  it('logs in with a valid password and returns no hash', async () => {
    users.findByEmail.mockResolvedValue(user);
    const res = await svc.login('a@b.co', 'Correct-Horse-9!');
    expect(res.accessToken).toBe('token');
    expect(JSON.stringify(res)).not.toContain('passwordHash');
  });
  it('rejects wrong password and unknown email with the same error', async () => {
    users.findByEmail.mockResolvedValue(user);
    await expect(svc.login('a@b.co', 'nope')).rejects.toBeInstanceOf(UnauthorizedException);
    users.findByEmail.mockResolvedValue(null);
    await expect(svc.login('x@y.z', 'nope')).rejects.toBeInstanceOf(UnauthorizedException);
  });
  it('changes password only with the correct current one and stores a hash', async () => {
    users.findById.mockResolvedValue(user);
    await expect(svc.changePassword('u1', 'wrong', 'New-Password-1!')).rejects.toBeInstanceOf(BadRequestException);
    await svc.changePassword('u1', 'Correct-Horse-9!', 'New-Password-1!');
    const stored = users.updatePasswordHash.mock.calls[0][1];
    expect(stored).not.toContain('New-Password-1!');
    expect(await bcrypt.compare('New-Password-1!', stored)).toBe(true);
  });
});
