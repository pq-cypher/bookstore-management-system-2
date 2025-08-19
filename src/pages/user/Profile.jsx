import { useState, useEffect, useContext, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { User, LogOut, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import UserContext from '../../contexts/UserContext.js';

export default function UserProfile() {
  const { setWishlistItemsCount, setCartItemsCount } = useContext(UserContext);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notification, setNotification] = useState(null);
  const [profile, setProfile] = useState({ full_name: '', email: '', created_at: '' });
  const [formData, setFormData] = useState({ full_name: '', email: '' });
  const [passwordData, setPasswordData] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const navigate = useNavigate();
  const passwordFormRef = useRef(null);

  // Fetch profile and check authentication on mount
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
        setIsAuthenticated(data.isAuthenticated);
        if (!data.isAuthenticated) {
          setNotification({ type: 'error', message: 'Please log in to view your profile' });
          navigate('/user-login');
        } else {
          fetchProfile();
        }
      } catch (err) {
        setNotification({ type: 'error', message: 'An error occurred while checking authentication' });
        console.error(err);
      }
    };

    const fetchProfile = async () => {
      try {
        const response = await fetch('/api/user/profile.php', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        if (!response.ok) throw new Error('Failed to fetch profile');
        const data = await response.json();
        if (data.success) {
          setProfile(data.user || { full_name: '', email: '', created_at: '' });
          setFormData({ full_name: data.user.full_name, email: data.user.email });
        } else {
          setNotification({ type: 'error', message: data.message || 'Failed to load profile' });
        }
      } catch (err) {
        setNotification({ type: 'error', message: 'An error occurred while loading profile' });
        console.error(err);
      }
    };

    // Fetch wishlist and cart counts for UserContext
    const fetchCounts = async () => {
      try {
        const wishlistResponse = await fetch('/api/wishlist/list.php', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        const wishlistData = await wishlistResponse.json();
        if (wishlistData.success) {
          setWishlistItemsCount(wishlistData.books?.length || 0);
        }

        const cartResponse = await fetch('/api/cart/list.php', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        const cartData = await cartResponse.json();
        if (cartData.success) {
          setCartItemsCount(cartData.items?.length || 0);
        }
      } catch (err) {
        console.error(err);
      }
    };

    checkAuth();
    fetchCounts();
  }, [navigate, setWishlistItemsCount, setCartItemsCount]);

  // Clear notification after 5 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Handle profile form submission
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!formData.full_name || !formData.email) {
      setNotification({ type: 'error', message: 'Full name and email are required' });
      return;
    }
    try {
      const response = await fetch('/api/user/profile.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ full_name: formData.full_name, email: formData.email }),
      });
      const data = await response.json();
      if (data.success) {
        setProfile({ ...profile, full_name: formData.full_name, email: formData.email });
        setNotification({ type: 'success', message: 'Profile updated successfully' });
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to update profile' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while updating profile' });
      console.error(err);
    }
  };

  // Handle password form submission
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passwordData.current_password || !passwordData.new_password || !passwordData.confirm_password) {
      setNotification({ type: 'error', message: 'All password fields are required' });
      return;
    }
    if (passwordData.new_password !== passwordData.confirm_password) {
      setNotification({ type: 'error', message: 'New password and confirm password do not match' });
      return;
    }
    try {
      const response = await fetch('/api/user/profile.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          current_password: passwordData.current_password,
          new_password: passwordData.new_password,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
        setShowPasswordForm(false);
        setNotification({ type: 'success', message: 'Password updated successfully' });
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to update password' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while updating password' });
      console.error(err);
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      const response = await fetch('/api/user/logout.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      const data = await response.json();
      if (data.success) {
        setIsAuthenticated(false);
        setWishlistItemsCount(0);
        setCartItemsCount(0);
        navigate('/user-login');
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to log out' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while logging out' });
      console.error(err);
    }
  };

  // Handle click outside password form
  const handleOverlayClick = (e) => {
    if (passwordFormRef.current && !passwordFormRef.current.contains(e.target)) {
      setShowPasswordForm(false);
      setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
    }
  };

  // Animation variants
  const containerVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  };

  const notificationVariants = {
    initial: { opacity: 0, x: '100%' },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: '100%' },
  };

  const modalVariants = {
    initial: { opacity: 0, x: '100%' },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: '100%' },
  };

  return (
    <div className="min-h-screen bg-[#fff8e1] py-10 px-4 sm:px-6 lg:px-8">
      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            className={`fixed top-4 right-4 z-50 max-w-sm w-full p-4 rounded-lg shadow-lg flex items-center justify-between
              ${notification.type === 'success' ? 'bg-green-100 text-green-800' : 
                notification.type === 'error' ? 'bg-red-100 text-red-800' : 
                'bg-yellow-100 text-yellow-800'}`}
            variants={notificationVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
          >
            <span className="text-sm font-medium">{notification.message}</span>
            <button
              onClick={() => setNotification(null)}
              className="p-1 rounded-full hover:bg-white/30"
              aria-label="Close notification"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.div
        className="max-w-3xl mx-auto mb-8"
        variants={containerVariants}
        initial="initial"
        animate="animate"
      >
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <User size={24} className="text-[#FFC107]" />
            <h1 className="text-2xl sm:text-3xl font-bold text-[#212121]">My Profile</h1>
          </div>
          <NavLink
            to="/"
            className="text-sm text-[#FFC107] hover:underline font-medium"
            aria-label="Back to home"
          >
            Home
          </NavLink>
        </div>
      </motion.div>

      {/* Profile Content */}
      <motion.div
        className="max-w-3xl mx-auto bg-white rounded-lg shadow-md p-6"
        variants={containerVariants}
        initial="initial"
        animate="animate"
        transition={{ delay: 0.1 }}
      >
        {isAuthenticated ? (
          <>
            {/* Profile Details */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-[#212121] mb-4">Profile Details</h2>
              <div className="space-y-2">
                <p className="text-sm text-[#616161]">
                  Full Name: <span className="font-medium">{profile.full_name}</span>
                </p>
                <p className="text-sm text-[#616161]">
                  Email: <span className="font-medium">{profile.email}</span>
                </p>
                <p className="text-sm text-[#616161]">
                  Account Created: <span className="font-medium">{new Date(profile.created_at).toLocaleDateString()}</span>
                </p>
              </div>
            </div>

            {/* Update Profile Form */}
            <form onSubmit={handleProfileSubmit} className="space-y-4 mb-6">
              <div>
                <label htmlFor="full_name" className="block text-sm font-medium text-[#212121]">
                  Full Name
                </label>
                <input
                  type="text"
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="mt-1 block w-full sm:w-3/4 border border-gray-200 rounded-lg p-2 text-sm text-[#212121] focus:ring-2 focus:ring-[#FFC107] focus:border-[#FFC107] outline-none"
                  required
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-[#212121]">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1 block w-full sm:w-3/4 border border-gray-200 rounded-lg p-2 text-sm text-[#212121] focus:ring-2 focus:ring-[#FFC107] focus:border-[#FFC107] outline-none"
                  required
                />
              </div>
              <div className="flex gap-4">
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#FFC107] text-[#212121] rounded-lg text-sm font-medium hover:bg-[#FFB300] transition-colors"
                >
                  Update Profile
                </button>
                <button
                  onClick={() => setShowPasswordForm(true)}
                  className="px-4 py-2 bg-[#212121] text-white rounded-lg text-sm font-medium hover:bg-[#424242] transition-colors"
                >
                  Change Password
                </button>
              </div>
            </form>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-800 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors"
            >
              <LogOut size={16} /> Log Out
            </button>
          </>
        ) : (
          <p className="text-[#616161] text-sm">Loading profile information...</p>
        )}
      </motion.div>

      {/* Password Change Modal */}
      <AnimatePresence>
        {showPasswordForm && (
          <>
            <motion.div
              className="fixed inset-0 bg-[#212121] bg-opacity-70 z-50"
              variants={modalVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              onClick={handleOverlayClick}
            />
            <motion.div
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-xl z-50 flex flex-col overflow-hidden"
              variants={modalVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.4 }}
              ref={passwordFormRef}
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-semibold text-[#212121]">Change Password</h3>
                <button
                  onClick={() => {
                    setShowPasswordForm(false);
                    setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
                  }}
                  className="p-2 rounded-full text-[#616161] hover:bg-gray-100 transition-colors"
                  aria-label="Close password form"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="flex-1 overflow-y-auto p-6">
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="current_password" className="block text-sm font-medium text-[#212121]">
                      Current Password
                    </label>
                    <input
                      type="password"
                      id="current_password"
                      value={passwordData.current_password}
                      onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                      className="mt-1 block w-full border border-gray-200 rounded-lg p-2 text-sm text-[#212121] focus:ring-2 focus:ring-[#FFC107] focus:border-[#FFC107] outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="new_password" className="block text-sm font-medium text-[#212121]">
                      New Password
                    </label>
                    <input
                      type="password"
                      id="new_password"
                      value={passwordData.new_password}
                      onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                      className="mt-1 block w-full border border-gray-200 rounded-lg p-2 text-sm text-[#212121] focus:ring-2 focus:ring-[#FFC107] focus:border-[#FFC107] outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="confirm_password" className="block text-sm font-medium text-[#212121]">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      id="confirm_password"
                      value={passwordData.confirm_password}
                      onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                      className="mt-1 block w-full border border-gray-200 rounded-lg p-2 text-sm text-[#212121] focus:ring-2 focus:ring-[#FFC107] focus:border-[#FFC107] outline-none"
                      required
                    />
                  </div>
                  <div className="flex justify-end gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowPasswordForm(false);
                        setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
                      }}
                      className="px-4 py-2 bg-gray-200 text-[#212121] rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#FFC107] text-[#212121] rounded-lg text-sm font-medium hover:bg-[#FFB300] transition-colors"
                    >
                      Update Password
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}