import { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Mail, Lock, Loader, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function UserResetPassword() {
  const [stage, setStage] = useState('email'); // email, otp, password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({ email: '', otp: '', newPassword: '', confirmPassword: '', general: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const errorRef = useRef(null);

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
    const newErrors = { email: '', otp: '', newPassword: '', confirmPassword: '', general: '' };

    if (stage === 'email' && email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (stage === 'otp' && otp && !/^\d{6}$/.test(otp)) {
      newErrors.otp = 'OTP must be a 6-digit number';
    }
    if (stage === 'password') {
      if (newPassword && newPassword.length < 6) {
        newErrors.newPassword = 'Password must be at least 6 characters';
      }
      if (confirmPassword && confirmPassword !== newPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    setErrors(newErrors);
  }, [email, otp, newPassword, confirmPassword, stage]);

  // Scroll to error message when it appears
  useEffect(() => {
    if (errors.general && errorRef.current) {
      errorRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [errors.general]);

  // Handle email submission
  const handleEmailSubmit = async (e) => {
    e.preventDefault();

    const newErrors = { email: '', general: '' };
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (newErrors.email) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    setErrors({ email: '', general: '' });

    try {
      const response = await fetch('/api/user/reset-password-request.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      if (data.success) {
        setStage('otp');
        setErrors({ email: '', general: 'OTP sent to your email' });
      } else {
        setErrors({ email: '', general: data.message || 'Failed to send OTP' });
      }
    } catch (err) {
      setErrors({ email: '', general: 'An error occurred while sending the OTP' });
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle OTP submission
  const handleOtpSubmit = async (e) => {
    e.preventDefault();

    const newErrors = { otp: '', general: '' };
    if (!otp) {
      newErrors.otp = 'OTP is required';
    } else if (!/^\d{6}$/.test(otp)) {
      newErrors.otp = 'OTP must be a 6-digit number';
    }

    if (newErrors.otp) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    setErrors({ otp: '', general: '' });

    try {
      const response = await fetch('/api/user/verify-otp.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();
      if (data.success) {
        setStage('password');
      } else {
        setErrors({ otp: '', general: data.message || 'Invalid or expired OTP' });
      }
    } catch (err) {
      setErrors({ otp: '', general: 'An error occurred while verifying the OTP' });
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle password submission
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    const newErrors = { newPassword: '', confirmPassword: '', general: '' };
    if (!newPassword) {
      newErrors.newPassword = 'Password is required';
    } else if (newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (confirmPassword !== newPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (newErrors.newPassword || newErrors.confirmPassword) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    setErrors({ newPassword: '', confirmPassword: '', general: '' });

    try {
      const response = await fetch('/api/user/reset-password.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, otp, new_password: newPassword }),
      });

      const data = await response.json();
      if (data.success) {
        setErrors({ newPassword: '', confirmPassword: '', general: 'Password reset successfully. Redirecting to login...' });
        setTimeout(() => navigate('/user-login?reset=success'), 2000);
      } else {
        setErrors({ newPassword: '', confirmPassword: '', general: data.message || 'Failed to reset password' });
      }
    } catch (err) {
      setErrors({ newPassword: '', confirmPassword: '', general: 'An error occurred while resetting the password' });
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle modal close
  const handleCloseModal = () => {
    setStage('email');
    setOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setErrors({ email: '', otp: '', newPassword: '', confirmPassword: '', general: '' });
  };

  // Animation variants
  const containerVariants = {
    initial: { opacity: 0, y: 50 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
  };

  const modalVariants = {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: 'easeOut' } },
    exit: { opacity: 0, scale: 0.9, transition: { duration: 0.3 } },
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
          <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight">Reset Password</h1>
          <nav className="flex justify-center gap-2 text-sm text-gray-500 mt-3">
            <NavLink to="/" className="text-[#ffcc00] hover:underline font-medium">Home</NavLink>
            <span className="text-gray-400">&gt;</span>
            <span className="text-[#1a1a1a] font-medium">Reset Password</span>
          </nav>
        </div>

        {/* General Error/Success Message for Email Stage */}
        {errors.general && stage === 'email' && (
          <div
            className={`bg-${errors.general.includes('sent') ? 'green' : 'red'}-50 text-${errors.general.includes('sent') ? 'green' : 'red'}-700 text-sm p-4 rounded-lg mb-6 text-center font-medium`}
          >
            {errors.general}
          </div>
        )}

        {/* Email Form */}
        {stage === 'email' && (
          <form onSubmit={handleEmailSubmit} className="space-y-6">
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
            <button
              type="submit"
              className="w-full bg-[#ffcc00] text-[#1a1a1a] py-3 rounded-lg font-semibold text-sm hover:bg-[#e6b800] transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? <Loader size={20} className="animate-spin" /> : 'Send OTP'}
            </button>
          </form>
        )}
        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{' '}
          <NavLink to="/user-login" className="text-[#ffcc00] hover:underline font-medium">
            Sign In
          </NavLink>
        </p>
      </motion.div>

      {/* OTP Modal */}
      <AnimatePresence>
        {stage === 'otp' && (
          <motion.div
            className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50"
            variants={modalVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={handleCloseModal}
          >
            <motion.div
              className="bg-white rounded-2xl w-full max-w-md p-8 flex flex-col max-h-[90vh] overflow-hidden"
              variants={modalVariants}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-[#1a1a1a]">Enter OTP</h2>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>
              {errors.general && (
                <div
                  ref={errorRef}
                  className={`bg-${errors.general.includes('sent') ? 'green' : 'red'}-50 text-${errors.general.includes('sent') ? 'green' : 'red'}-700 text-sm p-4 rounded-lg mb-6 text-center font-medium`}
                >
                  {errors.general}
                </div>
              )}
              <form onSubmit={handleOtpSubmit} className="space-y-6">
                <div className="relative group">
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className={`w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#ffcc00] focus:border-[#ffcc00] outline-none transition-all duration-200
                      ${errors.otp ? 'border-red-400' : ''}`}
                    placeholder="6-digit OTP"
                    disabled={isLoading}
                  />
                  {errors.otp && (
                    <p className="text-red-500 text-xs mt-1.5">{errors.otp}</p>
                  )}
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#ffcc00] text-[#1a1a1a] py-3 rounded-lg font-semibold text-sm hover:bg-[#e6b800] transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={isLoading}
                >
                  {isLoading ? <Loader size={20} className="animate-spin" /> : 'Verify OTP'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Password Modal */}
      <AnimatePresence>
        {stage === 'password' && (
          <motion.div
            className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50"
            variants={modalVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={handleCloseModal}
          >
            <motion.div
              className="bg-white rounded-2xl w-full max-w-md p-8 flex flex-col max-h-[90vh] overflow-hidden"
              variants={modalVariants}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-[#1a1a1a]">Set New Password</h2>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>
              {errors.general && (
                <div
                  ref={errorRef}
                  className={`bg-${errors.general.includes('successfully') ? 'green' : 'red'}-50 text-${errors.general.includes('successfully') ? 'green' : 'red'}-700 text-sm p-4 rounded-lg mb-6 text-center font-medium`}
                >
                  {errors.general}
                </div>
              )}
              <form onSubmit={handlePasswordSubmit} className="space-y-6">
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock size={20} className="text-gray-400 group-focus-within:text-[#ffcc00]" />
                  </div>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#ffcc00] focus:border-[#ffcc00] outline-none transition-all duration-200
                      ${errors.newPassword ? 'border-red-400' : ''}`}
                    placeholder="New password"
                    disabled={isLoading}
                  />
                  {errors.newPassword && (
                    <p className="text-red-500 text-xs mt-1.5">{errors.newPassword}</p>
                  )}
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock size={20} className="text-gray-400 group-focus-within:text-[#ffcc00]" />
                  </div>
                  <input
                    type="password"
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
                <button
                  type="submit"
                  className="w-full bg-[#ffcc00] text-[#1a1a1a] py-3 rounded-lg font-semibold text-sm hover:bg-[#e6b800] transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={isLoading}
                >
                  {isLoading ? <Loader size={20} className="animate-spin" /> : 'Reset Password'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}