'use client';

import { motion } from 'framer-motion';

// Wrap anything in <Reveal> and it slides/fades in when you scroll to it.
export default function Reveal({ children, delay = 0, y = 28, x = 0, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
