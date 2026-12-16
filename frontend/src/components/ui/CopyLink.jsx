import { useEffect, useRef, useState } from 'react';
import { Check, Copy, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { SPRING_PRESS } from './motion.js';

export function CopyLink({ slug }) {
  const [status, setStatus] = useState('Copy link');
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL('/' + slug, location.origin).href);
      setStatus('Copied!');
    } catch {
      setStatus('Copy failed');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus('Copy link'), 2000);
  }
  const Icon = status === 'Copied!' ? Check : status === 'Copy failed' ? AlertCircle : Copy;
  return (
    <motion.button
      type="button"
      aria-live="polite"
      onClick={copy}
      whileTap={{ scale: 0.95 }}
      transition={SPRING_PRESS}
      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#eaf5eb] px-3 py-1 text-sm font-semibold text-[#145b43]"
    >
      <motion.span
        key={status}
        initial={{ scale: 0.55, rotate: -25 }}
        animate={{ scale: 1, rotate: 0 }}
      >
        <Icon size={15} />
      </motion.span>
      {status}
    </motion.button>
  );
}
