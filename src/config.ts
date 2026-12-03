// Configuración central del sitio: edita aquí tus datos de contacto y marca.
export const SITE = {
  nombre: 'Invitaciones Web',
  dominio: 'tudominio.cl',
  // Versiones sin ".cl": '/logo-sin-cl-light.png' (para fondo blanco) o '/logo-sin-cl-dark-gold.png' (para fondo oscuro)
  logo: '/logo-sin-cl-light.png',
  descripcion:
    'Invitaciones digitales interactivas para bodas, XV años, baby shower y cumpleaños en Chile, Latinoamérica, España y EE. UU., con sobre 3D y confirmación de asistencia.',
  // Formato internacional sin "+" ni espacios (Chile: 569XXXXXXXX)
  whatsapp: '56945701201',
  whatsappDisplay: '+56 9 4570 1201',
  email: 'ignaciocarlos016@gmail.com',
  ciudad: 'Desde Chile para Latinoamérica, España y EE. UU.',
};

export const waLink = (mensaje = 'Hola, me interesa cotizar una invitación digital') =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(mensaje)}`;

export const clp = (n: number) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(n);

export type Currency = 'CLP' | 'USD' | 'MXN' | 'PEN' | 'ARS' | 'COP' | 'BRL' | 'EUR';

export const CURRENCIES: { code: Currency; label: string }[] = [
  { code: 'CLP', label: 'Chile (CLP)' },
  { code: 'USD', label: 'US Dollar (USD)' },
  { code: 'MXN', label: 'México (MXN)' },
  { code: 'PEN', label: 'Perú (PEN)' },
  { code: 'ARS', label: 'Argentina (ARS)' },
  { code: 'COP', label: 'Colombia (COP)' },
  { code: 'BRL', label: 'Brasil (BRL)' },
  { code: 'EUR', label: 'Europa (EUR)' },
];

const USD_MAP: Record<number, number> = {
  9990: 12,
  19990: 22,
  29990: 32,
  34990: 38,
  39990: 42,
  49990: 52,
  59990: 62,
  69990: 72,
};

export const clpToUsd = (n: number) => USD_MAP[n] ?? Math.max(10, Math.round(n / 900));

const USD_RATES: Record<Exclude<Currency, 'CLP' | 'USD'>, { rate: number; roundTo: number; format: (v: number) => string }> = {
  MXN: { rate: 19, roundTo: 10, format: (v) => `$${v.toLocaleString('es-MX')} MXN` },
  PEN: { rate: 3.75, roundTo: 5, format: (v) => `S/ ${v.toLocaleString('es-PE')}` },
  ARS: { rate: 1150, roundTo: 500, format: (v) => `$${v.toLocaleString('es-AR')} ARS` },
  COP: { rate: 4100, roundTo: 1000, format: (v) => `$${v.toLocaleString('es-CO')} COP` },
  BRL: { rate: 5.5, roundTo: 5, format: (v) => `R$ ${v.toLocaleString('pt-BR')}` },
  EUR: { rate: 0.92, roundTo: 1, format: (v) => `€${v}` },
};

export const formatPrice = (clpAmount: number, currency: Currency = 'CLP') => {
  if (currency === 'CLP') return clp(clpAmount);
  const usd = clpToUsd(clpAmount);
  if (currency === 'USD') return `$${usd} USD`;
  const cfg = USD_RATES[currency];
  const converted = Math.round((usd * cfg.rate) / cfg.roundTo) * cfg.roundTo;
  return cfg.format(converted);
};

export const isCurrency = (v: string | null | undefined): v is Currency =>
  Boolean(v && CURRENCIES.some((c) => c.code === v));

export const detectCurrencyByTimezone = (tz: string): Currency => {
  if (tz === 'America/Santiago' || tz === 'Pacific/Easter') return 'CLP';
  if (tz.startsWith('America/Mexico') || tz === 'America/Monterrey' || tz === 'America/Cancun' || tz === 'America/Tijuana') return 'MXN';
  if (tz === 'America/Lima') return 'PEN';
  if (tz.startsWith('America/Argentina')) return 'ARS';
  if (tz === 'America/Bogota') return 'COP';
  if (tz.startsWith('America/Sao_Paulo') || tz === 'America/Fortaleza' || tz === 'America/Recife') return 'BRL';
  if (tz.startsWith('Europe/')) return 'EUR';
  return 'USD';
};
