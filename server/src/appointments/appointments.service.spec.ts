import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AppointmentsService, assertValidFutureDate, STATUS_TRANSITIONS, todayInNairobi } from './appointments.service';

const dto = {
  customerName: 'Jane Test', phone: '+254700000000', vehicleMake: 'Toyota', vehicleModel: 'Vitz',
  serviceId: '11111111-1111-4111-8111-111111111111', preferredDate: '2099-01-10', preferredTime: '09:00',
  description: 'Front bumper scratch needing paint.',
};

function make(overrides: Record<string, unknown> = {}) {
  const prisma: any = {
    service: { findFirst: jest.fn().mockResolvedValue({ id: dto.serviceId, name: 'Spray Painting' }) },
    appointment: {
      create: jest.fn().mockImplementation(async ({ data }) => ({ id: 'a1', status: 'PENDING', ...data })),
      findUnique: jest.fn(), update: jest.fn().mockImplementation(async ({ data }) => data), delete: jest.fn(),
    },
    ...overrides,
  };
  return { svc: new AppointmentsService(prisma), prisma };
}

describe('date rules', () => {
  it('uses the Nairobi calendar day (UTC+3)', () => {
    expect(todayInNairobi(new Date('2026-12-01T22:30:00Z'))).toBe('2026-12-02');
  });
  it('rejects past, impossible and accepts today/future dates', () => {
    const now = new Date('2026-12-01T10:00:00Z');
    expect(() => assertValidFutureDate('2026-11-30', now)).toThrow(BadRequestException);
    expect(() => assertValidFutureDate('2026-02-30', now)).toThrow(BadRequestException);
    expect(assertValidFutureDate('2026-12-01', now).toISOString()).toContain('2026-12-01');
  });
});

describe('AppointmentsService', () => {
  it('creates a PENDING request, snapshots the service name and never says "confirmed"', async () => {
    const { svc, prisma } = make();
    const res = await svc.create({ ...dto, registrationNumber: 'kaa 1a' } as any);
    expect(prisma.appointment.create.mock.calls[0][0].data).toMatchObject({ serviceName: 'Spray Painting', registrationNumber: 'KAA 1A' });
    expect(res.status).toBe('PENDING');
    expect(res.message).toMatch(/not confirmed/i);
  });
  it('rejects a missing/inactive service', async () => {
    const { svc } = make({ service: { findFirst: jest.fn().mockResolvedValue(null) } });
    await expect(svc.create(dto as any)).rejects.toBeInstanceOf(BadRequestException);
  });
  it('enforces status transitions', async () => {
    const { svc, prisma } = make();
    prisma.appointment.findUnique.mockResolvedValue({ id: 'a1', status: 'PENDING' });
    await expect(svc.updateStatus('a1', 'COMPLETED')).rejects.toBeInstanceOf(BadRequestException);
    await expect(svc.updateStatus('a1', 'CONFIRMED')).resolves.toBeDefined();
    prisma.appointment.findUnique.mockResolvedValue({ id: 'a1', status: 'CANCELLED' });
    await expect(svc.updateStatus('a1', 'PENDING')).rejects.toBeInstanceOf(BadRequestException);
  });
  it('404s on unknown appointment', async () => {
    const { svc, prisma } = make();
    prisma.appointment.findUnique.mockResolvedValue(null);
    await expect(svc.updateStatus('x', 'CONFIRMED')).rejects.toBeInstanceOf(NotFoundException);
    await expect(svc.remove('x')).rejects.toBeInstanceOf(NotFoundException);
  });
  it('terminal states have no exits', () => {
    expect(STATUS_TRANSITIONS.COMPLETED).toEqual([]);
    expect(STATUS_TRANSITIONS.CANCELLED).toEqual([]);
  });
});
