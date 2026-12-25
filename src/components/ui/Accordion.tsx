import { useState, createContext, useContext, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const AccordionCtx = createContext<{ openId: string | null; toggle: (id: string) => void } | null>(null);

export function Accordion({ children }: { children: ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const toggle = (id: string) => setOpenId((cur) => (cur === id ? null : id));
  return (
    <AccordionCtx.Provider value={{ openId, toggle }}>
      <div className="divide-y divide-line border border-line rounded-card bg-white overflow-hidden">{children}</div>
    </AccordionCtx.Provider>
  );
}

export function AccordionItem({ id, question, answer }: { id: string; question: string; answer: string }) {
  const ctx = useContext(AccordionCtx);
  if (!ctx) throw new Error('AccordionItem must be inside Accordion');
  const open = ctx.openId === id;
  const bodyId = `accordion-body-${id}`;

  return (
    <div className="bg-white">
      <button
        className="flex w-full items-center justify-between gap-4 px-5 sm:px-6 py-5 text-left"
        onClick={() => ctx.toggle(id)}
        aria-expanded={open}
        aria-controls={bodyId}
      >
        <span className="font-display font-semibold text-[15.5px] text-navy-deep">{question}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }} className="shrink-0 text-teal-700">
          <ChevronDown className="h-5 w-5" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={bodyId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <p className="px-5 sm:px-6 pb-5 text-[14.5px] text-subtle leading-relaxed">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Reveal wrapper for scroll-triggered sections using GSAP (kept for consistent markup) */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} data-reveal className={className}>
      {children}
    </div>
  );
}
