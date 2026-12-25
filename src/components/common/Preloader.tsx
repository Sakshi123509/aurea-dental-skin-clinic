import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { env } from '@/utils/formatters';

export default function Preloader() {
  const [done, setDone] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 1400;
    const tick = () => {
      const pct = Math.min(100, ((Date.now() - start) / duration) * 100);
      setProgress(pct);
      if (pct < 100) requestAnimationFrame(tick);
      else setTimeout(() => setDone(true), 250);
    };
    requestAnimationFrame(tick);
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center"
          exit={{ opacity: 0, transition: { duration: 0.5 } }}
          aria-hidden
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-700 text-white font-display font-extrabold text-2xl mb-6">
              A
            </span>
            <p className="font-display font-extrabold text-xl tracking-tight text-navy-deep">{env.clinicName}</p>
            <p className="text-xs tracking-[0.3em] uppercase text-subtle mt-2 mb-8">Confidence begins with care</p>
            <div className="w-44 h-0.5 bg-line rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-600 rounded-full transition-[width] duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
