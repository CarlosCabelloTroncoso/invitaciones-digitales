import { useEffect, useMemo, useRef, useState } from 'react';
import { formatPrice, isCurrency, type Currency } from '@/config';

export type Item = {
  slug: string;
  titulo: string;
  evento: string;
  plan: 'basica' | 'personalizada' | 'premium';
  precio: number;
  descripcion: string;
  colores: string[];
  destacado: boolean;
  caracteristicas: string[];
  imagen?: string;
};

const EVENTOS: Record<'es' | 'en', Record<string, string>> = {
  es: {
    todos: 'Todos',
    boda: 'Bodas',
    infantil: 'Infantiles',
    xv: 'XV años',
    'baby-shower': 'Baby shower',
    cumpleanos: 'Cumpleaños',
  },
  en: {
    todos: 'All',
    boda: 'Weddings',
    infantil: 'Kids',
    xv: 'Quinceañera',
    'baby-shower': 'Baby shower',
    cumpleanos: 'Birthdays',
  },
};

const PLANES: Record<'es' | 'en', Record<string, string>> = {
  es: {
    basica: 'Básica',
    personalizada: 'Personalizada',
    premium: 'Premium',
  },
  en: {
    basica: 'Basic',
    personalizada: 'Custom',
    premium: 'Premium',
  },
};

const formatMoneda = (n: number, cur: Currency) => formatPrice(n, cur);

const WaIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="shrink-0" aria-hidden="true">
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zm-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88zm8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41z" />
  </svg>
);

export default function Catalogo({ items, whatsapp }: { items: Item[]; whatsapp: string }) {
  const [evento, setEvento] = useState('todos');
  const [index, setIndex] = useState(0);
  const [activo, setActivo] = useState<Item | null>(null);
  const [currency, setCurrency] = useState<Currency>('CLP');
  const [lang, setLang] = useState<'es' | 'en'>('es');
  const [dragging, setDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  useEffect(() => {
    const read = () => {
      const c = document.documentElement.dataset.currency;
      if (isCurrency(c)) setCurrency(c);
      const l = document.documentElement.dataset.lang;
      if (l === 'es' || l === 'en') setLang(l);
    };
    read();
    const onCur = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (isCurrency(detail)) setCurrency(detail);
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

  const eventosDisponibles = useMemo(
    () => ['todos', ...Array.from(new Set(items.map((i) => i.evento)))],
    [items]
  );

  const filtrados = useMemo(
    () => items.filter((i) => evento === 'todos' || i.evento === evento),
    [items, evento]
  );

  useEffect(() => {
    setIndex(0);
    trackRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  }, [evento]);

  useEffect(() => {
    if (!activo) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [activo]);

  const scrollToSlide = (target: number) => {
    const el = trackRef.current;
    if (!el || filtrados.length === 0) return;
    const clamped = Math.max(0, Math.min(target, filtrados.length - 1));
    const card = el.children[clamped] as HTMLElement | undefined;
    if (card) {
      el.scrollTo({ left: card.offsetLeft, behavior: 'smooth' });
    }
    setIndex(clamped);
  };

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const scrollLeft = el.scrollLeft;
    let closest = 0;
    let minDiff = Infinity;
    Array.from(el.children).forEach((child, i) => {
      const htmlChild = child as HTMLElement;
      const diff = Math.abs(htmlChild.offsetLeft - scrollLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closest = i;
      }
    });
    setIndex(closest);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = trackRef.current;
    if (!el) return;
    dragState.current = { active: true, startX: e.pageX, scrollLeft: el.scrollLeft, moved: false };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    const el = trackRef.current;
    if (!el) return;
    const dx = e.pageX - dragState.current.startX;
    if (Math.abs(dx) > 5) dragState.current.moved = true;
    el.scrollLeft = dragState.current.scrollLeft - dx * 1.15;
  };

  const endDrag = () => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    setDragging(false);
  };

  const progressPct = filtrados.length > 1 ? ((index + 1) / filtrados.length) * 100 : 100;

  const wa = (i: Item) =>
    `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hola, quiero encargar el diseño "${i.titulo}" (${formatMoneda(i.precio, currency)})`)}`;

  const isCutout = (img?: string) => Boolean(img?.startsWith('/demos/'));

  return (
    <div>
      {/* Filtros horizontales + controles del carrusel */}
      <div className="flex items-center justify-between gap-3">
        <div
          className="no-scrollbar -mx-1 flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto px-1 py-0.5 sm:flex-wrap"
          role="tablist"
          aria-label="Filtrar por evento"
        >
          {eventosDisponibles.map((e) => {
            const active = evento === e;
            return (
              <button
                key={e}
                onClick={() => setEvento(e)}
                role="tab"
                aria-selected={active}
                className={`h-9 shrink-0 rounded-[8px] border px-3.5 text-xs font-medium transition-[background-color,border-color,color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-900 focus-visible:ring-offset-1 active:scale-[0.97] ${
                  active
                    ? 'border-charcoal-900 bg-charcoal-900 text-paper-50'
                    : 'border-charcoal-900/12 bg-paper-50 text-charcoal-600 hover:border-charcoal-900/25 hover:text-charcoal-900'
                }`}
              >
                {EVENTOS[lang][e] ?? e}
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="font-mono text-xs text-charcoal-400 num">
            {String(index + 1).padStart(2, '0')} / {String(filtrados.length).padStart(2, '0')}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollToSlide(index - 1)}
              disabled={index <= 0}
              aria-label="Anterior"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal-900/14 bg-paper-50 text-charcoal-900 transition-[transform,background-color,border-color] duration-200 hover:border-charcoal-900/30 hover:bg-paper-200 active:scale-95 disabled:opacity-30"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(index + 1)}
              disabled={index >= filtrados.length - 1}
              aria-label="Siguiente"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal-900/14 bg-paper-50 text-charcoal-900 transition-[transform,background-color,border-color] duration-200 hover:border-charcoal-900/30 hover:bg-paper-200 active:scale-95 disabled:opacity-30"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Carrusel editorial con arrastre fluido, formato retrato 4:5 y desvanecido lateral */}
      <div className="relative mt-7">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          className={`no-scrollbar flex gap-5 overflow-x-auto pb-5 pt-1 sm:gap-6 ${
            dragging ? 'cursor-grabbing select-none' : 'snap-x snap-mandatory cursor-grab'
          }`}
        >
          {filtrados.map((item) => {
            const cutout = isCutout(item.imagen);
            const [bgColor] = item.colores;
            return (
              <article
                key={item.slug}
                className="group relative flex w-[80vw] max-w-[310px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[18px] border border-charcoal-900/10 bg-paper-50 shadow-[0_18px_42px_-26px_rgba(18,18,20,0.18)] transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-1 hover:border-charcoal-900/22 hover:shadow-[0_26px_54px_-24px_rgba(18,18,20,0.24)] sm:w-[300px] sm:max-w-none md:w-[320px] lg:w-[340px]"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (!dragState.current.moved) setActivo(item);
                  }}
                  className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-900"
                  aria-label={`Ver detalles de ${item.titulo}`}
                >
                  <div
                    style={
                      cutout
                        ? { background: `radial-gradient(circle at 50% 45%, ${bgColor}18 0%, #f4f1ea 85%)` }
                        : undefined
                    }
                    className="relative aspect-[4/5] w-full overflow-hidden border-b border-charcoal-900/8 bg-paper-200"
                  >
                    {item.imagen && (
                      <img
                        src={item.imagen}
                        alt={item.titulo}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        width="480"
                        height="600"
                        className={`h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.04] ${
                          cutout ? 'object-contain p-6 drop-shadow-[0_14px_24px_rgba(18,18,20,0.18)]' : 'object-cover'
                        }`}
                      />
                    )}

                    {/* Etiquetas superiores + muestras de color */}
                    <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                      <span className="truncate rounded-full border border-charcoal-900/10 bg-paper-50/92 px-3 py-1 text-[10px] font-medium text-charcoal-700 backdrop-blur-md sm:text-[11px]">
                        {EVENTOS[lang][item.evento] ?? item.evento} · {PLANES[lang][item.plan]}
                      </span>
                      {item.destacado && (
                        <span className="shrink-0 rounded-full border border-gold-400/50 bg-paper-50/95 px-2.5 py-1 text-[10px] font-medium text-gold-600 backdrop-blur-md sm:text-[11px]">
                          {lang === 'en' ? 'Featured' : 'Destacada'}
                        </span>
                      )}
                    </div>

                    {/* Pill discreta de vista rápida en hover */}
                    <div className="pointer-events-none absolute inset-x-3.5 bottom-3.5 flex items-center justify-between">
                      <div className="flex items-center -space-x-1" aria-hidden="true">
                        {item.colores.slice(0, 2).map((hex) => (
                          <span
                            key={hex}
                            style={{ backgroundColor: hex }}
                            className="h-4 w-4 rounded-full border border-paper-50 shadow-xs"
                          />
                        ))}
                      </div>
                      <span className="translate-y-1 rounded-full bg-charcoal-900/85 px-3 py-1 text-[11px] font-medium text-paper-50 opacity-0 backdrop-blur-md transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-y-0 group-hover:opacity-100">
                        {lang === 'en' ? 'Quick view' : 'Vista rápida'}
                      </span>
                    </div>
                  </div>

                  <div className="px-4.5 pt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="truncate font-display text-2xl font-medium leading-tight text-charcoal-900">{item.titulo}</h3>
                      <span className="shrink-0 text-sm font-semibold text-indigo-900 num">
                        {formatMoneda(item.precio, currency)}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-charcoal-600">{item.descripcion}</p>
                  </div>
                </button>

                <div className="mt-4 grid grid-cols-2 gap-2 px-4.5 pb-4.5">
                  <a
                    href={`/demos/${item.slug}/`}
                    target="_blank"
                    rel="noopener"
                    className="btn-ghost h-9.5 px-2.5 text-xs sm:px-3"
                  >
                    <span>{lang === 'en' ? 'Live demo' : 'Ver demo'}</span>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="shrink-0" aria-hidden="true">
                      <path d="M7 17 17 7M9 7h8v8" />
                    </svg>
                  </a>
                  <a
                    href={wa(item)}
                    target="_blank"
                    rel="noopener"
                    className="btn-primary h-9.5 px-2.5 text-xs sm:px-3"
                  >
                    <WaIcon />
                    <span>{lang === 'en' ? 'Order now' : 'La quiero'}</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Desvanecido sutil en borde derecho (solo escritorio) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-12 bg-gradient-to-l from-paper-100 to-transparent lg:block"
        />
      </div>

      {/* Barra de progreso editorial continua */}
      {filtrados.length > 1 && (
        <div className="mt-2 flex items-center gap-3">
          <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-charcoal-900/10">
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full rounded-full bg-charcoal-900 transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
            />
          </div>
          <span className="font-mono text-[11px] text-charcoal-400 num">
            {lang === 'en' ? 'Drag or use arrows' : 'Desliza o usa las flechas'}
          </span>
        </div>
      )}

      {/* Modal nativo con animación CSS de GPU (sin runtime de motion) */}
      {activo && (
        <div
          className="modal-fade fixed inset-0 z-[60] flex items-end justify-center bg-charcoal-900/45 p-0 backdrop-blur-xs sm:items-center sm:p-6"
          onClick={() => setActivo(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activo.titulo}
            onClick={(e) => e.stopPropagation()}
            className="modal-panel grid max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-[18px] border border-charcoal-900/14 bg-paper-50 p-3 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_32px_64px_-24px_rgba(18,18,20,0.32)] sm:rounded-[18px] sm:pb-3 md:grid-cols-2"
          >
            <div
              style={
                isCutout(activo.imagen)
                  ? { background: `radial-gradient(circle at 50% 45%, ${activo.colores[0]}18 0%, #f4f1ea 88%)` }
                  : undefined
              }
              className="aspect-[16/10] overflow-hidden rounded-[10px] border border-charcoal-900/10 bg-paper-200 sm:aspect-[4/3] md:aspect-auto"
            >
              {activo.imagen && (
                <img
                  src={activo.imagen}
                  alt={activo.titulo}
                  decoding="async"
                  className={`h-full w-full ${isCutout(activo.imagen) ? 'object-contain p-6' : 'object-cover'}`}
                />
              )}
            </div>

            <div className="flex flex-col justify-between p-4 sm:p-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-gold-600">{lang === 'en' ? `Plan ${PLANES.en[activo.plan]}` : `Plan ${PLANES.es[activo.plan]}`}</span>
                  <button
                    onClick={() => setActivo(null)}
                    className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-charcoal-900/12 bg-paper-100 text-charcoal-700 hover:bg-paper-200"
                    aria-label="Cerrar"
                  >
                    ✕
                  </button>
                </div>
                <h3 className="mt-2 font-display text-2xl text-charcoal-900 sm:text-3xl">{activo.titulo}</h3>
                <ul className="mt-4 space-y-2 border-t border-charcoal-900/10 pt-4 text-xs text-charcoal-700">
                  {activo.caracteristicas.map((c) => (
                    <li key={c} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-charcoal-900/10 pt-4">
                <span className="font-mono text-xl font-medium text-charcoal-900 num">{formatMoneda(activo.precio, currency)}</span>
                <div className="flex gap-2">
                  <a href={`/demos/${activo.slug}/`} target="_blank" rel="noopener" className="btn-ghost h-9 px-3 text-xs">
                    {lang === 'en' ? 'Live demo' : 'Ver demo'}
                  </a>
                  <a href={wa(activo)} target="_blank" rel="noopener" className="btn-primary h-9 px-3.5 text-xs">
                    <WaIcon />
                    <span>{lang === 'en' ? 'Order' : 'Pedir'}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
