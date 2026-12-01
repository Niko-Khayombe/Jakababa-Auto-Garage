export const DEFAULT_SETTINGS = {
  businessName: 'Jakababa Auto Garage',
  tagline: 'Bringing Your Car Back to Life.',
  description:
    'Automotive care, vehicle spray painting, body works, mechanical repairs, diagnostics and detailing. Contact us to discuss your vehicle and request an appointment.',
  phone: '',
  email: '',
  whatsapp: '',
  location: '',
  mapEmbedUrl: null as string | null,
  openingHours: {} as Record<string, string>,
  socialLinks: { facebook: '', instagram: '', twitter: '', tiktok: '' } as Record<string, string>,
  aiEnabled: true,
  aiWelcomeMessage:
    "Hi! I'm the Jakababa virtual assistant. Ask me about spray painting, body works, repairs, diagnostics or detailing, or how to request an appointment.",
  aiBusinessInfo: '',
};
