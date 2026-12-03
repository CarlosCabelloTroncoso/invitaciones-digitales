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

export type Currency = 'CLP' | 'USD';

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

export const formatPrice = (clpAmount: number, currency: Currency = 'CLP') =>
  currency === 'USD' ? `$${clpToUsd(clpAmount)} USD` : clp(clpAmount);
