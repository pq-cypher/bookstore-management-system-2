import { NavLink } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Footer() {
  // Animation variants for the pulsing heart
  const heartVariants = {
    pulse: {
      scale: [1, 1.2, 1],
      transition: {
        repeat: Infinity,
        duration: 1,
        ease: 'easeInOut',
      },
    },
  };

  return (
    <footer className="bg-[#212121] w-full py-6 px-4 sm:px-6 flex items-center justify-center flex-wrap gap-2 text-sm text-[#FFC107] border-t border-[#FFC107]/20">
      Crafted with
      <motion.div variants={heartVariants} animate="pulse">
        <Heart size={18} className="text-[#FFC107]" fill="currentColor" />
      </motion.div>
      by
      <a
        href=""
        className="text-[#FFC107] hover:underline hover:text-[#FFB300] transition-colors duration-200"
      >
        NGBEDE OCHEFIJE FRIDAY
      </a>
    </footer>
  );
}