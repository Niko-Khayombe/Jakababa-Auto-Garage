import { fallbackReply } from './fallback';

const ctx = {
  businessName: 'Jakababa Auto Garage', phone: '+254 700 000 000', email: 'hello@jakababa.example', whatsapp: '+254 700 000 000', location: 'Nairobi',
  openingHours: { Monday: '08:00 – 17:30', Sunday: 'Closed' },
  services: [
    { name: 'Spray Painting', category: 'SPRAY_PAINTING', description: 'd', startingPrice: null },
    { name: 'Car Detailing', category: 'DETAILING', description: 'd', startingPrice: 3000 },
  ],
};

describe('fallbackReply', () => {
  it('explains body works vs spray painting', () => {
    const r = fallbackReply('What is the difference between body work and spray painting?', ctx);
    expect(r.reply).toMatch(/shape and structure/i);
    expect(r.reply).toMatch(/finish/i);
  });
  it('never invents prices: only configured starting prices are quoted', () => {
    const r = fallbackReply('How much does a respray cost?', ctx);
    expect(r.reply).toMatch(/can't give an exact quote/);
    expect(r.reply).toContain('Car Detailing from KES 3,000');
    expect(r.reply).not.toMatch(/Spray Painting from/);
  });
  it('explains booking is a request only', () => {
    expect(fallbackReply('I want to book an appointment', ctx).reply).toMatch(/not a confirmed booking/i);
  });
  it('shows configured opening hours and contact details', () => {
    expect(fallbackReply('what are your opening hours?', ctx).reply).toContain('Sunday: Closed');
    expect(fallbackReply('phone number please', ctx).reply).toContain('+254 700 000 000');
  });

  it('does not display blank contact details when none are configured', () => {
    const emptyCtx = {
      ...ctx,
      phone: '',
      email: '',
      whatsapp: '',
      location: '',
    };
    const r = fallbackReply('How can I contact you?', emptyCtx);
    expect(r.reply).toMatch(/not been configured/i);
    expect(r.reply).not.toContain('undefined');
  });

  it('handles missing opening hours without returning a blank response', () => {
    const emptyCtx = { ...ctx, openingHours: {} };
    const r = fallbackReply('What time do you open?', emptyCtx);
    expect(r.reply).toMatch(/not been configured/i);
  });

  it('includes configured WhatsApp contact information', () => {
    const r = fallbackReply('What is your WhatsApp number?', ctx);
    expect(r.reply).toContain('WhatsApp: +254 700 000 000');
  });

  it('recommends an inspection for unknown/diagnostic questions', () => {
    const r = fallbackReply('qwerty zxcv', ctx);
    expect(r.reply).toMatch(/technician|enquiry/i);
    expect(r.actions.length).toBeGreaterThan(0);
  });
});
