import { NavLink } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import unityBookshopLogo from '../../assets/images/unity-bookshop-logo.png';

export default function Footer() {
  // Animation variants for the pulsing heart
  const heartVariants = {
    pulse: {
      scale: [1, 1.3, 1],
      transition: {
        repeat: Infinity,
        duration: 1.2,
        ease: 'easeInOut',
      },
    },
  };

  return (
    <footer className="w-full bg-[#292929] py-12 px-6 text-white">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Section 1: Branding */}
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
            <img 
              src={unityBookshopLogo} 
              alt="Unity Bookshop Logo" 
              className="w-36 mb-6 hover:scale-105 transition-transform duration-300" 
            />
            <p className="text-gray-300 text-sm max-w-xs">
              Your destination for captivating stories and seamless book shopping experiences.
            </p>
          </div>

          {/* Section 2: Navigation */}
          <div className="flex flex-col items-center sm:items-start">
            <h3 className="text-lg font-semibold text-yellow-400 mb-4">Explore</h3>
            <div className="flex flex-col gap-3">
              <NavLink 
                to="/" 
                className="text-gray-300 text-center text-sm hover:text-yellow-400 transition-colors duration-200"
              >
                Home
              </NavLink>
              <NavLink 
                to="/books" 
                className="text-gray-300 text-center text-sm hover:text-yellow-400 transition-colors duration-200"
              >
                Books
              </NavLink>
            </div>
          </div>

          {/* Section 3: User Links */}
          <div className="flex flex-col items-center sm:items-start">
            <h3 className="text-lg font-semibold text-yellow-400 mb-4">Account</h3>
            <div className="flex flex-col gap-3">
              <NavLink 
                to="/user-login" 
                className="text-gray-300 text-center text-sm hover:text-yellow-400 transition-colors duration-200"
              >
                Login
              </NavLink>
              <NavLink 
                to="/register" 
                className="text-gray-300 text-center text-sm hover:text-yellow-400 transition-colors duration-200"
              >
                Register
              </NavLink>
              <NavLink 
                to="/reset-password" 
                className="text-gray-300 text-center text-sm hover:text-yellow-400 transition-colors duration-200"
              >
                Forgot Password
              </NavLink>
            </div>
          </div>

          {/* Section 4: Contact Info */}
          <div className="flex flex-col items-center sm:items-start">
            <h3 className="text-lg font-semibold text-yellow-400 mb-4">Get in Touch</h3>
            <p className="text-gray-300 text-sm mb-2 text-center">
              <span className="font-medium">Email:</span> info@unitybookshop.com
            </p>
            <p className="text-gray-300 text-sm text-center">
              <span className="font-medium">Location:</span> Suite 0-07 Business Throne Plaza, JD Gomwalk Street, Gudu Plaza, Abuja
            </p>
          </div>
        </div>

        {/* Developer Credit */}
        <div className="mt-12 pt-8 border-t border-gray-700 flex flex-col sm:flex-row items-center justify-center gap-2 text-center">
          <span className="text-gray-400 text-sm">Crafted with</span>
          <motion.div variants={heartVariants} animate="pulse">
            <Heart size={18} className="text-yellow-400" fill="currentColor" />
          </motion.div>
          <span className="text-gray-400 text-sm">by</span>
          <a href="" className="text-yellow-400 text-sm font-medium hover:underline">
            NGBEDE OCHEFIJE FRIDAY
          </a>
        </div>
      </div>
    </footer>
  );
}