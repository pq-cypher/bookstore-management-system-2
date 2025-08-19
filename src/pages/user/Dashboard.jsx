import { useState, useEffect, useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Package, User, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import UserContext from '../../contexts/UserContext.js';

export default function UserDashboard() {
  const { wishlistItemsCount, setWishlistItemsCount, cartItemsCount, setCartItemsCount } = useContext(UserContext);
  const [user, setUser] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notification, setNotification] = useState(null);
  const navigate = useNavigate();

  // Fetch user data, authentication status, orders, wishlist, and cart on mount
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
          setNotification({ type: 'error', message: 'Please log in to view your dashboard' });
          navigate('/user-login');
        } else {
          setUser(data.user);
          fetchDashboardData();
        }
      } catch (err) {
        setNotification({ type: 'error', message: 'An error occurred while checking authentication' });
        console.error(err);
      }
    };

    const fetchDashboardData = async () => {
      try {
        // Fetch recent orders
        const ordersResponse = await fetch('/api/orders/list.php?page=1&limit=3', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        if (!ordersResponse.ok) throw new Error('Failed to fetch orders');
        const ordersData = await ordersResponse.json();
        if (ordersData.success) {
          setRecentOrders(ordersData.orders || []);
        } else {
          setNotification({ type: 'error', message: ordersData.message || 'Failed to load orders' });
        }

        // Fetch wishlist count
        const wishlistResponse = await fetch('/api/wishlist/list.php', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        const wishlistData = await wishlistResponse.json();
        if (wishlistData.success) {
          setWishlistItemsCount(wishlistData.books?.length || 0);
        }

        // Fetch cart count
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
        setNotification({ type: 'error', message: 'An error occurred while loading dashboard data' });
        console.error(err);
      }
    };

    checkAuth();
  }, [navigate, setWishlistItemsCount, setCartItemsCount]);

  // Clear notification after 5 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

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

  if (!user) {
    return null; // Render nothing while loading or redirecting
  }

  function openOrderDetails(orderId) {
    navigate("/user/orders", { state: { orderId } });
  }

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

      {/* Header Banner */}
      <motion.div
        className="max-w-7xl mx-auto bg-[#FFC107] rounded-lg shadow-md p-6 mb-8"
        variants={containerVariants}
        initial="initial"
        animate="animate"
      >
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#212121]">
              Welcome back, {user.full_name}!
            </h1>
            <p className="text-sm text-[#424242] mt-1">
              Manage your profile, cart, wishlist, and orders.
            </p>
          </div>
          <NavLink
            to="/"
            className="flex items-center gap-2 px-4 py-2 bg-[#212121] text-white rounded-lg hover:bg-[#424242] transition-colors text-sm font-medium"
            aria-label="Back to home"
          >
            Home <ArrowRight size={16} />
          </NavLink>
        </div>
      </motion.div>

      {/* Quick Stats Bar */}
      <motion.div
        className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8"
        variants={containerVariants}
        initial="initial"
        animate="animate"
        transition={{ delay: 0.1 }}
      >
        {/* Profile Stats */}
        <div className="bg-white rounded-lg shadow-md p-4 flex items-center gap-4 hover:shadow-lg transition-shadow">
          <User size={24} className="text-[#FFC107]" />
          <div>
            <p className="text-sm font-medium text-[#212121]">Profile</p>
            <p className="text-xs text-[#616161]">{user.email}</p>
            <NavLink
              to="/user/profile"
              className="text-[#FFC107] hover:underline text-xs font-medium mt-1 inline-block"
            >
              Edit Profile
            </NavLink>
          </div>
        </div>

        {/* Wishlist Stats */}
        <div className="bg-white rounded-lg shadow-md p-4 flex items-center gap-4 hover:shadow-lg transition-shadow">
          <Heart size={24} className="text-[#FFC107]" />
          <div>
            <p className="text-sm font-medium text-[#212121]">
              Wishlist ({wishlistItemsCount})
            </p>
            <p className="text-xs text-[#616161]">
              {wishlistItemsCount === 1 ? '1 book' : `${wishlistItemsCount} books`}
            </p>
            <NavLink
              to="/user/wishlist"
              className="text-[#FFC107] hover:underline text-xs font-medium mt-1 inline-block"
            >
              View Wishlist
            </NavLink>
          </div>
        </div>

        {/* Cart Stats */}
        <div className="bg-white rounded-lg shadow-md p-4 flex items-center gap-4 hover:shadow-lg transition-shadow">
          <ShoppingCart size={24} className="text-[#FFC107]" />
          <div>
            <p className="text-sm font-medium text-[#212121]">
              Cart ({cartItemsCount})
            </p>
            <p className="text-xs text-[#616161]">
              {cartItemsCount === 1 ? '1 item' : `${cartItemsCount} items`}
            </p>
            <NavLink
              to="/user/cart"
              className="text-[#FFC107] hover:underline text-xs font-medium mt-1 inline-block"
            >
              View Cart
            </NavLink>
          </div>
        </div>
      </motion.div>

      {/* Recent Orders */}
      <motion.div
        className="max-w-7xl mx-auto bg-white rounded-lg shadow-md p-6"
        variants={containerVariants}
        initial="initial"
        animate="animate"
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center gap-3 mb-4">
          <Package size={24} className="text-[#FFC107]" />
          <h2 className="text-xl font-bold text-[#212121]">Recent Orders</h2>
        </div>
        {recentOrders.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-[#616161] text-sm">
              No recent orders.{' '}
              <NavLink to="/books" className="text-[#FFC107] hover:underline font-medium">
                Browse books
              </NavLink>{' '}
              to start shopping!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {recentOrders.map((order) => (
              <motion.div
                key={order.id}
                className="flex justify-between items-center border-b border-gray-200 py-4 last:border-b-0"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div>
                  <p className="text-sm font-medium text-[#212121]">
                    Order #{order.id}
                  </p>
                  <p className="text-xs text-[#616161]">
                    Placed: {new Date(order.created_at).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-[#616161]">
                    Total: <span className="font-medium">{Number(order.total).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}</span>
                  </p>
                  <p className="text-xs text-[#616161] capitalize">
                    Status: 
                    <span
                      className={`ml-1 ${
                        order.status === 'paid' ? 'text-green-600' :
                        order.status === 'pending' ? 'text-[#FFC107]' :
                        'text-red-600'
                      }`}
                    >
                      {order.status}
                    </span>
                  </p>
                </div>
                <button
                  onClick={() => openOrderDetails(order.id)}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-[#212121] bg-[#FFC107] rounded-lg hover:bg-[#FFB300] transition-colors"
                  aria-label={`View details for order ${order.id}`}
                >
                  Details <ArrowRight size={16} />
                </button>
              </motion.div>
            ))}
          </div>
        )}
        {recentOrders.length > 0 && (
          <NavLink
            to="/user/orders"
            className="flex items-center justify-center gap-2 px-4 py-2 mt-4 bg-[#FFC107] text-[#212121] rounded-lg hover:bg-[#FFB300] transition-colors text-sm font-medium"
            aria-label="View all orders"
          >
            All Orders <ArrowRight size={16} />
          </NavLink>
        )}
      </motion.div>
    </div>
  );
}