import { useEffect, useState } from 'react';

const FAQS_BY_LANG = {
  es: [
    {
      q: '¿Cómo funciona el pedido y cuánto demora?',
      a: 'Eliges un diseño, nos envías los datos de tu evento por WhatsApp y en 48 horas hábiles te entregamos el link listo para compartir.',
    },
    {
      q: '¿Cuál es la diferencia entre link general y boda con control de cupos?',
      a: 'El link general es un mismo enlace que reenvías sin límite a todos. En la boda con control de cupos cada familia recibe un pase personalizado con su nombre y cupos exactos asignados, y sus respuestas quedan anotadas en tu planilla.',
    },
    {
      q: '¿Qué pasa si cambia la hora o el lugar después de enviarla?',
      a: 'Actualizamos el dato en la página y el link sigue siendo el mismo, así que todos tus invitados ven la información corregida sin reenviar nada.',
    },
    {
      q: '¿Incluye mapa y confirmación por WhatsApp?',
      a: 'Sí, todos los planes incluyen mapa con ubicación exacta para llegar directo y botón de confirmación de asistencia.',
    },
    {
      q: '¿Cómo se paga desde Chile o desde el extranjero?',
      a: 'En Chile aceptamos transferencia bancaria y link de pago en pesos chilenos. Desde México, Colombia, Perú, España, EE. UU. y otros países puedes pagar de forma segura en dólares vía PayPal o tarjeta internacional.',
    },
  ],
  en: [
    {
      q: 'How does ordering work and how long does it take?',
      a: 'Choose a design, send us your event details via WhatsApp, and within 48 business hours we deliver your ready-to-share link.',
    },
    {
      q: 'What is the difference between a general link and personalized guest passes?',
      a: 'A general link is one URL you can forward to everyone. With personalized guest passes, each family receives their own link with their name and exact seat count, and RSVPs sync automatically to your spreadsheet.',
    },
    {
      q: 'What if the time or venue changes after I send it?',
      a: 'We update the page and the link stays the same, so all your guests see the updated details without resending anything.',
    },
    {
      q: 'Does it include a map and WhatsApp RSVP?',
      a: 'Yes, every plan includes an exact location map and one-tap RSVP confirmation.',
    },
    {
      q: 'How can I pay from abroad?',
      a: 'International clients (US, Mexico, Spain, Colombia, Peru, etc.) can pay securely in USD via PayPal or international credit/debit card. In Chile we also accept local bank transfer.',
    },
  ],
};

export default function FAQ() {
  const [abierto, setAbierto] = useState<number | null>(0);
  const [lang, setLang] = useState<'es' | 'en'>('es');

  useEffect(() => {
    const l = document.documentElement.dataset.lang;
    if (l === 'es' || l === 'en') setLang(l);
    const onLang = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail === 'es' || detail === 'en') setLang(detail);
    };
    window.addEventListener('langchange', onLang);
    return () => window.removeEventListener('langchange', onLang);
  }, []);

  const faqs = FAQS_BY_LANG[lang];

  return (
    <div className="divide-y divide-charcoal-900/10 border-y border-charcoal-900/10">
      {faqs.map((f, i) => {
        const open = abierto === i;
        return (
          <div key={f.q}>
            <button
              onClick={() => setAbierto(open ? null : i)}
              aria-expanded={open}
              className="flex w-full items-center justify-between gap-6 py-4 text-left transition-colors duration-200 hover:text-charcoal-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-900 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-100"
            >
              <span className={`text-sm font-medium transition-colors sm:text-base ${open ? 'text-charcoal-900' : 'text-charcoal-600'}`}>
                {f.q}
              </span>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-charcoal-900/12 bg-paper-50 text-charcoal-600">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  className={`transition-transform duration-200 ${open ? 'rotate-45 text-indigo-900' : ''}`}
                  aria-hidden="true"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
            </button>

            <div
              className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <p className="pb-4 pr-8 text-xs leading-5 text-charcoal-600 sm:text-sm sm:leading-6 num">
                  {f.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
