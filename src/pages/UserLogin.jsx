import { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader } from 'lucide-react';
import { motion } from 'framer-motion';

export default function UserLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '', general: '' });
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Check authentication status and URL params on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/user/check-auth.php', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        if (!response.ok) throw new Error('Failed to check authentication');
        const data = await response.json();
        if (data.isAuthenticated) {
          navigate('/user/dashboard');
        }
      } catch (err) {
        console.error(err);
      }
    };
    checkAuth();

    // Check for reset=success URL parameter
    const params = new URLSearchParams(location.search);
    if (params.get('reset') === 'success') {
      setSuccess('Password reset successful. Please login.');
      const timer = setTimeout(() => setSuccess(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [navigate, location.search]);

  // Validate fields as user types
  useEffect(() => {
    const newErrors = { email: '', password: '', general: '' };

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (password && password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
  }, [email, password]);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate fields before submission
    const newErrors = { email: '', password: '', general: '' };
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (newErrors.email || newErrors.password) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    setErrors({ email: '', password: '', general: '' });

    try {
      const response = await fetch('/api/user/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (data.success) {
        navigate('/user/dashboard');
      } else {
        setErrors({ email: '', password: '', general: data.message || 'Login failed' });
      }
    } catch (err) {
      setErrors({ email: '', password: '', general: 'An error occurred during login' });
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Animation variants
  const containerVariants = {
    initial: { opacity: 0, y: 50 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        className="max-w-lg w-full bg-white rounded-2xl shadow-lg p-10"
        variants={containerVariants}
        initial="initial"
        animate="animate"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight">Sign In</h1>
          <nav className="flex justify-center gap-2 text-sm text-gray-500 mt-3">
            <NavLink to="/" className="text-[#ffcc00] hover:underline font-medium">Home</NavLink>
            <span className="text-gray-400">&gt;</span>
            <span className="text-[#1a1a1a] font-medium">Sign In</span>
          </nav>
        </div>

        {/* Messages */}
        {success && (
          <div className="bg-green-50 text-green-700 text-sm p-4 rounded-lg mb-6 text-center font-medium">
            {success}
          </div>
        )}
        {errors.general && (
          <div className="bg-red-50 text-red-700 text-sm p-4 rounded-lg mb-6 text-center font-medium">
            {errors.general}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Field */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail size={20} className="text-gray-400 group-focus-within:text-[#ffcc00]" />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#ffcc00] focus:border-[#ffcc00] outline-none transition-all duration-200
                ${errors.email ? 'border-red-400' : ''}`}
              placeholder="Email address"
              disabled={isLoading}
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1.5">{errors.email}</p>
            )}
          </div>

          {/* Password Field */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock size={20} className="text-gray-400 group-focus-within:text-[#ffcc00]" />
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full pl-10 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#ffcc00] focus:border-[#ffcc00] outline-none transition-all duration-200
                ${errors.password ? 'border-red-400' : ''}`}
              placeholder="Password"
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#ffcc00] transition-colors duration-200"
              disabled={isLoading}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
            {errors.password && (
              <p className="text-red-500 text-xs mt-1.5">{errors.password}</p>
            )}
          </div>

          {/* Forgot Password Link */}
          <div className="text-right">
            <NavLink to="/reset-password" className="text-[#ffcc00] text-sm hover:underline font-medium">
              Forgot Password?
            </NavLink>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-[#ffcc00] text-[#1a1a1a] py-3 rounded-lg font-semibold text-sm hover:bg-[#e6b800] transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? <Loader size={20} className="animate-spin" /> : 'Sign In'}
          </button>
        </form>

        {/* Register Link */}
        <p className="text-center text-sm text-gray-600 mt-6">
          Don't have an account?{' '}
          <NavLink to="/register" className="text-[#ffcc00] hover:underline font-medium">
            Register Now
          </NavLink>
        </p>
      </motion.div>
    </div>
  );
}