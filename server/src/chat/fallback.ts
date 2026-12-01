export interface ChatAction { label: string; to: string }
export interface ChatReply { reply: string; actions: ChatAction[] }

interface Ctx {
  businessName: string;
  phone: string;
  email: string;
  whatsapp: string;
  location: string;
  openingHours: Record<string, string>;
  services: { name: string; category: string; description: string; startingPrice: number | null }[];
}

const BOOK: ChatAction = { label: 'Request an appointment', to: '/booking' };
const CONTACT: ChatAction = { label: 'Contact the garage', to: '/contact' };
const SERVICES: ChatAction = { label: 'View services', to: '/services' };

const has = (t: string, words: string[]) => words.some((w) => t.includes(w));

/** Rules-based assistant used when no OpenAI key is configured or the API fails. Never invents prices or guarantees. */
export function fallbackReply(userText: string, ctx: Ctx): ChatReply {
  const t = userText.toLowerCase();
  const hours = Object.entries(ctx.openingHours)
    .filter(([, h]) => typeof h === 'string' && h.trim())
    .map(([d, h]) => `${d}: ${h.trim()}`)
    .join('\n');
  const byCat = (c: string) => ctx.services.filter((s) => s.category === c);

  if (has(t, ['difference', 'vs', 'versus']) && has(t, ['body', 'panel', 'dent']) && has(t, ['paint', 'spray', 'respray'])) {
    return {
      reply:
        'Body works fix the shape and structure of the vehicle: panel beating, dent removal, bumper repairs and panel replacement after damage. ' +
        'Spray painting fixes the finish: resprays, panel painting, colour matching, scratch repair and clear coat. ' +
        'Accident damage usually needs both, with body work first and paint after. A technician has to inspect the car to tell which you need.',
      actions: [BOOK, SERVICES],
    };
  }
  if (has(t, ['price', 'cost', 'quote', 'how much', 'estimate', 'charge'])) {
    const priced = ctx.services.filter((s) => s.startingPrice != null);
    const list = priced.length ? ` Listed starting prices: ${priced.map((s) => `${s.name} from KES ${s.startingPrice!.toLocaleString('en-KE')}`).join('; ')}.` : '';
    return {
      reply: `Final prices depend on the vehicle and the amount of work, so I can't give an exact quote here.${list} Request an appointment or contact the garage for an inspection-based quote.`,
      actions: [BOOK, CONTACT],
    };
  }
  if (has(t, ['book', 'appointment', 'schedule', 'reserve', 'slot'])) {
    return {
      reply:
        'You can request an appointment on the booking page: choose a service, your vehicle details and a preferred date and time. ' +
        'It is a request, not a confirmed booking — the garage will contact you to confirm. I can\'t see availability.',
      actions: [BOOK],
    };
  }
  if (has(t, ['hour', 'open', 'close', 'when are you', 'time do you'])) {
    return {
      reply: hours
        ? `Our opening hours:\n${hours}`
        : 'Our opening hours have not been configured yet. Please contact the garage to confirm availability.',
      actions: [CONTACT],
    };
  }
  if (has(t, ['phone', 'call', 'email', 'contact', 'whatsapp', 'address', 'where', 'location', 'find you'])) {
    const details = [
      ctx.phone?.trim() ? `Phone: ${ctx.phone.trim()}` : '',
      ctx.email?.trim() ? `Email: ${ctx.email.trim()}` : '',
      ctx.whatsapp?.trim() ? `WhatsApp: ${ctx.whatsapp.trim()}` : '',
      ctx.location?.trim() ? `Location: ${ctx.location.trim()}` : '',
    ].filter(Boolean);

    return {
      reply: details.length
        ? `Here are the available contact details:\n${details.join('\n')}`
        : 'Contact details have not been configured yet. Please use the contact page to send an enquiry.',
      actions: [CONTACT],
    };
  }
  if (has(t, ['spray', 'paint', 'respray', 'colour', 'color', 'scratch', 'clear coat', 'polish'])) {
    const names = byCat('SPRAY_PAINTING').map((s) => s.name).join(', ');
    return {
      reply: `Spray painting covers full and partial resprays, panel painting, colour matching, scratch repair and clear coat finishing.${names ? ` Currently listed: ${names}.` : ''} For an accurate recommendation the car needs to be seen in person.`,
      actions: [BOOK, SERVICES],
    };
  }
  if (has(t, ['body', 'dent', 'panel', 'bumper', 'accident', 'crash', 'collision'])) {
    return {
      reply: 'Body works include accident damage restoration, panel beating, dent removal, bumper repairs, panel replacement and body restoration. After an accident, please do not rely on a chat answer for safety — have the vehicle inspected.',
      actions: [BOOK, SERVICES],
    };
  }
  if (has(t, ['engine', 'brake', 'suspension', 'service', 'oil', 'mechanic', 'repair', 'noise', 'smoke', 'overheat'])) {
    return {
      reply: 'Mechanical repairs include engine, brake and suspension work, general servicing and oil and filter changes. I can\'t diagnose a fault from a description — if the car is unsafe to drive (brake problems, overheating, smoke), please don\'t drive it, and contact the garage.',
      actions: [BOOK, CONTACT],
    };
  }
  if (has(t, ['diagnos', 'warning light', 'check engine', 'scan', 'fault', 'electrical', 'obd'])) {
    return {
      reply: 'Computer diagnostics include fault scanning, engine warning light diagnosis and electrical fault diagnosis. A scan points to the cause, but a mechanic still needs to confirm it. You can request a diagnostics appointment.',
      actions: [BOOK],
    };
  }
  if (has(t, ['detail', 'clean', 'interior', 'headlight', 'wax'])) {
    return {
      reply: 'Car detailing includes interior cleaning, exterior polishing, headlight restoration and finishing.',
      actions: [BOOK, SERVICES],
    };
  }
  if (has(t, ['service', 'offer', 'do you do', 'what can', 'help'])) {
    const names = ctx.services.map((s) => s.name);
    return {
      reply: `${ctx.businessName} specialises in spray painting and body works, and also offers mechanical repairs, computer diagnostics and car detailing.${names.length ? ` Current services: ${names.join(', ')}.` : ''}`,
      actions: [SERVICES, BOOK],
    };
  }
  if (has(t, ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'jambo'])) {
    return { reply: `Hello! I can tell you about our services, opening hours, or how to request an appointment. What do you need?`, actions: [SERVICES, BOOK] };
  }
  return {
    reply: 'I\'m not sure I can answer that reliably. For anything that needs a look at your vehicle, please send us an enquiry or request an appointment and a technician will follow up.',
    actions: [CONTACT, BOOK],
  };
}
