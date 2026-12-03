import { useEffect, useState } from 'react';

type Tramo = {
  id: string;
  rango: string;
  precio: number;
};

const TRAMOS: Tramo[] = [
  { id: '30', rango: 'Hasta 30 invitados', precio: 29990 },
  { id: '50', rango: 'Hasta 50 invitados', precio: 39990 },
  { id: '100', rango: '51 a 100 invitados', precio: 49990 },
  { id: '150', rango: '101 a 150 invitados', precio: 59990 },
  { id: '250', rango: '151 a 250 invitados', precio: 69990 },
];

const USD_MAP: Record<number, number> = {
  29990: 32,
  39990: 42,
  49990: 52,
  59990: 62,
  69990: 72,
};

const formatMoneda = (n: number, cur: 'CLP' | 'USD') =>
  cur === 'USD'
    ? `$${USD_MAP[n] ?? Math.max(10, Math.round(n / 900))} USD`
    : new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(n);

export default function CotizadorBodas({ whatsapp }: { whatsapp: string }) {
  const [seleccionado, setSeleccionado] = useState<string>('50');
  const [currency, setCurrency] = useState<'CLP' | 'USD'>('CLP');
  const [lang, setLang] = useState<'es' | 'en'>('es');
  const tramo = TRAMOS.find((t) => t.id === seleccionado) ?? TRAMOS[1];

  useEffect(() => {
    const read = () => {
      const c = document.documentElement.dataset.currency;
      if (c === 'USD' || c === 'CLP') setCurrency(c);
      const l = document.documentElement.dataset.lang;
      if (l === 'es' || l === 'en') setLang(l);
    };
    read();
    const onCur = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail === 'USD' || detail === 'CLP') setCurrency(detail);
    };
    const onLang = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail === 'es' || detail === 'en') setLang(detail);
    };
    window.addEventListener('currencychange', onCur);
    window.addEventListener('langchange', onLang);
    return () => {
      window.removeEventListener('currencychange', onCur);
      window.removeEventListener('langchange', onLang);
    };
  }, []);

  const linkWa = `https://wa.me/${whatsapp}?text=${encodeURIComponent(
    `Hola, quiero cotizar una invitación de boda con gestión de invitados (${tramo.rango} · ${formatMoneda(tramo.precio, currency)})`
  )}`;

  return (
    <div className="sheet-ivory mt-6 p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <h3 className="font-display text-2xl text-charcoal-900">
            {lang === 'en' ? 'Weddings with personalized guest passes' : 'Bodas con pases personalizados por familia'}
          </h3>
          <p className="mt-1.5 text-xs leading-5 text-charcoal-600 sm:text-sm">
            {lang === 'en'
              ? 'Each family opens their own pass (e.g. "Smith Family · 3 seats") and RSVPs are saved automatically to your spreadsheet.'
              : 'Cada familia abre su propio pase (ej. “Familia Pérez · 3 cupos”) y las confirmaciones se guardan solas en tu planilla.'}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
          <span className="font-mono text-2xl font-medium text-charcoal-900 num">{formatMoneda(tramo.precio, currency)}</span>
          <a href={linkWa} target="_blank" rel="noopener" className="btn-primary h-10 w-full px-4 text-xs sm:w-auto">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="shrink-0" aria-hidden="true">
              <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zm-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88zm8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41z" />
            </svg>
            <span>{lang === 'en' ? `Order (${tramo.id} guests)` : `Pedir ${tramo.rango.toLowerCase()}`}</span>
          </a>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-5" role="radiogroup" aria-label="Cantidad de invitados">
        {TRAMOS.map((t, idx) => {
          const active = t.id === seleccionado;
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setSeleccionado(t.id)}
              className={`flex flex-col justify-between rounded-[8px] border p-3 text-left transition-[background-color,border-color,color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-900 focus-visible:ring-offset-2 active:scale-[0.98] ${
                idx === 4 ? 'col-span-2 lg:col-span-1' : ''
              } ${
                active
                  ? 'border-charcoal-900 bg-charcoal-900 text-paper-50'
                  : 'border-charcoal-900/12 bg-paper-50 text-charcoal-700 hover:border-charcoal-900/28 hover:text-charcoal-900'
              }`}
            >
              <span className="text-xs font-medium">{t.rango}</span>
              <span className={`mt-1 font-mono text-xs num ${active ? 'text-gold-300' : 'text-indigo-900'}`}>
                {formatMoneda(t.precio, currency)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
