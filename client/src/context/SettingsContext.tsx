import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../services/api';
import type { BusinessSettings } from '../types';

// Shown until the API responds or when it is unavailable. Business contact details are configured by the administrator.
const FALLBACK: BusinessSettings = {
  businessName: 'Jakababa Auto Garage',
  tagline: 'Bringing Your Car Back to Life.',
  description: 'Automotive care, vehicle spray painting, body works, mechanical repairs, diagnostics and detailing.',
  phone: '', email: '', whatsapp: '', location: '', mapEmbedUrl: null,
  openingHours: {}, socialLinks: {}, aiEnabled: false, aiWelcomeMessage: '',
};

interface SettingsState { settings: BusinessSettings; loaded: boolean; refresh: () => void }
const Ctx = createContext<SettingsState>({ settings: FALLBACK, loaded: false, refresh: () => {} });

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<BusinessSettings>(FALLBACK);
  const [loaded, setLoaded] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    api.settings().then((s) => setSettings(s)).catch(() => undefined).finally(() => setLoaded(true));
  }, [tick]);

  return <Ctx.Provider value={{ settings, loaded, refresh: () => setTick((t) => t + 1) }}>{children}</Ctx.Provider>;
}
export const useSettings = () => useContext(Ctx);
