import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Siren, X } from 'lucide-react';
import { whatsappLink } from '@/utils/formatters';
import { fetchClinicSettings } from '@/services/publicService';
import type { ClinicSettings } from '@/services/types';

export default function WhatsAppButton() {
  const [settings, setSettings] = useState<ClinicSettings | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    fetchClinicSettings().then(setSettings).catch(() => null);
  }, []);

  const number = settings?.whatsapp_number;
  const emergency = settings?.emergency_phone;
  if (!number && !emergency) return null;

  const message =
    settings?.whatsapp_message ||
    'Hello, I would like to know more about your dental and skin treatments and book a consultation.';

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {expanded && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="card p-4 w-64 text-sm"
        >
          <button
            className="absolute top-2 right-2 text-subtle hover:text-navy-deep"
            onClick={() => setExpanded(false)}
            aria-label="Close quick contacts"
          >
            <X className="h-4 w-4" />
          </button>
          {number && (
            <a
              href={whatsappLink(number, message)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-green-50 transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-green-600" />
              <span>Chat on WhatsApp</span>
            </a>
          )}
          {emergency && (
            <a
              href={`tel:${emergency}`}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-red-50 transition-colors"
            >
              <Siren className="h-4 w-4 text-error" />
              <span>
                Emergency call
                <span className="block text-xs text-subtle">For urgent care, call the clinic directly.</span>
              </span>
            </a>
          )}
        </motion.div>
      )}
      <motion.button
        onClick={() => number && setExpanded((e) => !e)}
        className="h-13 w-13 h-[52px] w-[52px] rounded-full bg-green-500 text-white shadow-lift flex items-center justify-center hover:bg-green-600 transition-colors"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        aria-label="Contact options"
      >
        <MessageCircle className="h-6 w-6" />
      </motion.button>
    </div>
  );
}
