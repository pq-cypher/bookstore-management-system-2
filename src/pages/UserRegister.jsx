import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, Loader } from 'lucide-react';
import { motion } from 'framer-motion';

export default function UserRegister() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({ fullName: '', email: '', password: '', confirmPassword: '', general: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  // Check authentication status on mount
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
  }, [navigate]);

  // Validate fields as user types
  useEffect(() => {
    const newErrors = { fullName: '', email: '', password: '', confirmPassword: '', general: '' };

    if (fullName && fullName.length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters';
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (password && password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (confirmPassword && confirmPassword !== password) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
  }, [fullName, email, password, confirmPassword]);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate fields before submission
    const newErrors = { fullName: '', email: '', password: '', confirmPassword: '', general: '' };
    if (!fullName) {
      newErrors.fullName = 'Full name is required';
    } else if (fullName.length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters';
    }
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
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (confirmPassword !== password) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (newErrors.fullName || newErrors.email || newErrors.password || newErrors.confirmPassword) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    setErrors({ fullName: '', email: '', password: '', confirmPassword: '', general: '' });

    try {
      const response = await fetch('/api/user/register.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ full_name: fullName, email, password }),
      });

      const data = await response.json();
      if (data.success) {
        navigate('/user/dashboard');
      } else {
        setErrors({ fullName: '', email: '', password: '', confirmPassword: '', general: data.message || 'Registration failed' });
      }
    } catch (err) {
      setErrors({ fullName: '', email: '', password: '', confirmPassword: '', general: 'An error occurred during registration' });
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
          <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight">Create Account</h1>
          <nav className="flex justify-center gap-2 text-sm text-gray-500 mt-3">
            <NavLink to="/" className="text-[#ffcc00] hover:underline font-medium">Home</NavLink>
            <span className="text-gray-400">&gt;</span>
            <span className="text-[#1a1a1a] font-medium">Register</span>
          </nav>
        </div>

        {/* General Error Message */}
        {errors.general && (
          <div className="bg-red-50 text-red-700 text-sm p-4 rounded-lg mb-6 text-center font-medium">
            {errors.general}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Full Name Field */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User size={20} className="text-gray-400 group-focus-within:text-[#ffcc00]" />
            </div>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#ffcc00] focus:border-[#ffcc00] outline-none transition-all duration-200
                ${errors.fullName ? 'border-red-400' : ''}`}
              placeholder="Full name"
              disabled={isLoading}
            />
            {errors.fullName && (
              <p className="text-red-500 text-xs mt-1.5">{errors.fullName}</p>
            )}
          </div>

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

          {/* Confirm Password Field */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock size={20} className="text-gray-400 group-focus-within:text-[#ffcc00]" />
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#ffcc00] focus:border-[#ffcc00] outline-none transition-all duration-200
                ${errors.confirmPassword ? 'border-red-400' : ''}`}
              placeholder="Confirm password"
              disabled={isLoading}
            />
            {errors.confirmPassword && (
              <p className="text-red-500 text-xs mt-1.5">{errors.confirmPassword}</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-[#ffcc00] text-[#1a1a1a] py-3 rounded-lg font-semibold text-sm hover:bg-[#e6b800] transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? <Loader size={20} className="animate-spin" /> : 'Create Account'}
          </button>
        </form>

        {/* Login Link */}
        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{' '}
          <NavLink to="/user-login" className="text-[#ffcc00] hover:underline font-medium">
            Sign In
          </NavLink>
        </p>
      </motion.div>
    </div>
  );
}