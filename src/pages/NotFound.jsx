import { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

// Animation variants
const containerVariants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.4,
      duration: 0.6,
      ease: 'easeOut',
    },
  },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.3 } },
};

const itemVariants = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

const buttonVariants = {
  initial: { scale: 1 },
  hover: { scale: 1.05, transition: { duration: 0.2 } },
  tap: { scale: 0.95 },
};

export default function NotFound() {
  const { pathname } = useLocation();

  // Determine return link based on URL
  const isAdminRoute = pathname.startsWith('/admin');
  const returnLink = isAdminRoute ? '/admin/dashboard' : '/';
  const returnText = isAdminRoute ? 'Return to Admin Dashboard' : 'Return to Home';

  // Set document title
  useEffect(() => {
    document.title = '404 - Page Not Found';
    return () => {
      document.title = 'Bookstore'; // Reset to default title
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 sm:p-6">
      <motion.div
        className="max-w-lg w-full bg-white rounded-2xl shadow-xl p-10 text-center"
        variants={containerVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        role="alert"
        aria-labelledby="not-found-heading"
      >
        <div className="flex flex-col items-center space-y-6">
          {/* Icon */}
          <motion.div variants={itemVariants}>
            <AlertTriangle
              size={60}
              className="text-[#ffcc00]"
              aria-hidden="true"
            />
          </motion.div>

          {/* Heading */}
          <motion.h1
            id="not-found-heading"
            className="text-6xl sm:text-7xl font-extrabold text-[#1a1a1a] tracking-tight"
            variants={itemVariants}
          >
            404
          </motion.h1>

          {/* Message */}
          <motion.p
            className="text-base sm:text-lg text-gray-600 leading-relaxed"
            variants={itemVariants}
          >
            Oops! The page you're looking for can't be found or has been moved.
          </motion.p>

          {/* Button */}
          <motion.div variants={itemVariants}>
            <NavLink to={returnLink}>
              <motion.button
                className="px-6 py-3 bg-[#ffcc00] text-[#1a1a1a] rounded-lg font-semibold text-sm hover:bg-[#e6b800] focus:outline-none focus:ring-2 focus:ring-[#ffcc00] focus:ring-offset-2 transition-colors duration-200"
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                aria-label={returnText}
              >
                {returnText}
              </motion.button>
            </NavLink>
          </motion.div>
        </div>
      </motion.div>

      {/* Background animation */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-yellow-100/10 to-orange-100/10 z-[-1]"
        animate={{
          opacity: [0.4, 0.7, 0.4],
          transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
        }}
      />
    </div>
  );
}