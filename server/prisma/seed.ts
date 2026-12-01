/* Development seed. Safe to re-run: services/settings are upserted, gallery is only seeded when empty,
 * and an existing admin's password is never overwritten. No real customer data is created. */
import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, ServiceCategory } from '../src/generated/prisma/client';
import { DEFAULT_SETTINGS } from '../src/settings/defaults';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const services = [
  {
    name: 'Spray Painting', slug: 'spray-painting', category: ServiceCategory.SPRAY_PAINTING, sortOrder: 1,
    imageUrl: '/images/service-spray-painting.svg',
    description: 'Professional vehicle painting from a single panel to a full respray, with careful colour matching and a durable clear coat finish.',
    features: ['Full vehicle resprays', 'Partial vehicle repainting', 'Panel painting', 'Colour matching', 'Scratch repair and paint correction', 'Clear coat finishing'],
    benefits: ['A uniform, factory-style finish', 'Protects exposed metal from rust', 'Restores faded or damaged paint'],
  },
  {
    name: 'Body Works', slug: 'body-works', category: ServiceCategory.BODY_WORKS, sortOrder: 2,
    imageUrl: '/images/service-body-works.svg',
    description: 'Accident damage restoration and panel repair that brings the shape and structure of your vehicle back, ready for paint.',
    features: ['Accident damage restoration', 'Panel beating', 'Dent removal', 'Bumper repairs', 'Panel replacement', 'Vehicle body restoration'],
    benefits: ['Panels that line up properly again', 'A solid base for a perfect paint finish', 'One workshop for repair and repaint'],
  },
  {
    name: 'Mechanical Repairs', slug: 'mechanical-repairs', category: ServiceCategory.MECHANICAL, sortOrder: 3,
    imageUrl: '/images/service-mechanical.svg',
    description: 'Servicing and repairs for the engine, brakes and suspension, so your vehicle stays dependable on Kenyan roads.',
    features: ['Engine repairs', 'Brake repairs', 'Suspension repairs', 'General vehicle servicing', 'Oil and filter changes'],
    benefits: ['Fewer breakdowns', 'Safer braking and handling', 'Clear explanation of the work needed'],
  },
  {
    name: 'Computer Diagnostics', slug: 'computer-diagnostics', category: ServiceCategory.DIAGNOSTICS, sortOrder: 4,
    imageUrl: '/images/service-diagnostics.svg',
    description: 'Electronic fault scanning to find out why a warning light is on, before parts are replaced by guesswork.',
    features: ['Vehicle fault scanning', 'Engine warning light diagnosis', 'Electrical fault diagnosis', 'General vehicle diagnostics'],
    benefits: ['Find the cause, not just the symptom', 'Avoid unnecessary part replacement', 'Know the problem before you approve repairs'],
  },
  {
    name: 'Car Detailing', slug: 'car-detailing', category: ServiceCategory.DETAILING, sortOrder: 5,
    imageUrl: '/images/service-detailing.svg',
    description: 'Interior and exterior detailing that makes a vehicle look cared for, from deep cleaning to polish and headlight restoration.',
    features: ['Interior cleaning', 'Exterior polishing', 'Headlight restoration', 'Vehicle finishing'],
    benefits: ['A cleaner, fresher cabin', 'Better looking paintwork', 'Clearer headlights for night driving'],
  },
];

const gallery = [
  { title: 'Gloss vehicle respray', category: ServiceCategory.SPRAY_PAINTING, imageUrl: '/images/gallery-spray-1.svg' },
  { title: 'Automotive paint colour matching', category: ServiceCategory.SPRAY_PAINTING, imageUrl: '/images/gallery-spray-2.svg' },
  { title: 'Vehicle door dent repair', category: ServiceCategory.BODY_WORKS, imageUrl: '/images/gallery-body-1.svg' },
  { title: 'Bumper restoration', category: ServiceCategory.BODY_WORKS, imageUrl: '/images/gallery-body-2.svg' },
  { title: 'Brake servicing', category: ServiceCategory.MECHANICAL, imageUrl: '/images/gallery-mech-1.svg' },
  { title: 'Suspension repair', category: ServiceCategory.MECHANICAL, imageUrl: '/images/gallery-mech-2.svg' },
  { title: 'Interior detailing', category: ServiceCategory.DETAILING, imageUrl: '/images/gallery-detail-1.svg' },
  { title: 'Headlight restoration', category: ServiceCategory.DETAILING, imageUrl: '/images/gallery-detail-2.svg' },
];

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Set a valid SEED_ADMIN_EMAIL before running the seed.');
  }

  const existing = await prisma.user.findUnique({ where: { email } });

  if (!existing) {
    const password = process.env.SEED_ADMIN_PASSWORD;

    if (!password || password.length < 16) {
      throw new Error('To create an administrator, set SEED_ADMIN_PASSWORD to a password of at least 16 characters.');
    }

    await prisma.user.create({
      data: {
        name: 'Site Administrator',
        email,
        passwordHash: await bcrypt.hash(password, 12),
        role: 'ADMIN',
      },
    });
    console.log(`Created administrator account: ${email}`);
  } else {
    console.log(`Administrator ${email} already exists — password left unchanged.`);
  }

  await prisma.businessSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1, ...DEFAULT_SETTINGS } });

  for (const s of services) {
    await prisma.service.upsert({ where: { slug: s.slug }, update: {}, create: s });
  }
  if ((await prisma.galleryItem.count()) === 0) {
    await prisma.galleryItem.createMany({
      data: gallery.map((g) => ({ ...g, description: 'Illustrative automotive service photograph.', isStockImage: true })),
    });
  }
  console.log('Seed complete.');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
