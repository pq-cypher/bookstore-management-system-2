import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Package, ShoppingCart, Book, Users, DollarSign, X, Landmark } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notification, setNotification] = useState(null);
  const [metrics, setMetrics] = useState({
    totalBooks: 0,
    totalOrders: 0,
    lowStockBooks: 0,
    totalUsers: 0,
    totalRevenue: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const navigate = useNavigate();

  // Fetch dashboard data and check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/admin/check-auth.php', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        if (!response.ok) throw new Error('Failed to check authentication');
        const data = await response.json();
        setIsAuthenticated(data.isAuthenticated);
        if (!data.isAuthenticated) {
          setNotification({ type: 'error', message: 'Please log in to access the admin dashboard' });
          navigate('/admin-login');
        } else {
          fetchDashboardData();
        }
      } catch (err) {
        setNotification({ type: 'error', message: 'An error occurred while checking authentication' });
        console.error(err);
      }
    };

    const fetchDashboardData = async () => {
      try {
        // Fetch metrics
        const metricsResponse = await fetch('/api/admin/dashboard.php', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        if (!metricsResponse.ok) throw new Error('Failed to fetch dashboard metrics');
        const metricsData = await metricsResponse.json();
        if (metricsData.success) {
          setMetrics(metricsData.metrics || {
            totalBooks: 0,
            totalOrders: 0,
            lowStockBooks: 0,
            totalUsers: 0,
            totalRevenue: 0,
          });
        } else {
          setNotification({ type: 'error', message: metricsData.message || 'Failed to load dashboard metrics' });
        }

        // Fetch recent orders
        const ordersResponse = await fetch('/api/orders/list.php?limit=5', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        if (!ordersResponse.ok) throw new Error('Failed to fetch recent orders');
        const ordersData = await ordersResponse.json();
        if (ordersData.success) {
          setRecentOrders(ordersData.orders || []);
        } else {
          setNotification({ type: 'error', message: ordersData.message || 'Failed to load recent orders' });
        }
      } catch (err) {
        setNotification({ type: 'error', message: 'An error occurred while loading dashboard data' });
        console.error(err);
      }
    };

    checkAuth();
  }, [navigate]);

  // Clear notification after 5 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Animation variants
  const notificationVariants = {
    initial: { opacity: 0, x: '100%' },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: '100%' },
  };

  const cardVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4, ease: 'easeOut' },
  };

  return (
    <div className="min-h-screen bg-[#fff8e1] py-8 px-4 sm:px-6 lg:px-8">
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
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.div
        className="max-w-6xl mx-auto mb-6 flex justify-between items-center"
        variants={cardVariants}
        initial="initial"
        animate="animate"
        transition={{ duration: 0.4 }}
      >
        <div>
          <h1 className="text-2xl font-bold text-[#212121]">Admin Dashboard</h1>
          <p className="text-sm text-[#616161]">
            <NavLink to="/" className="text-[#FFC107] hover:underline">Home</NavLink> &gt; Admin Dashboard
          </p>
        </div>
        <div className="flex gap-2">
          <NavLink
            to="/admin/books"
            className="px-3 py-1.5 bg-[#FFC107] text-[#212121] rounded-lg text-sm font-medium hover:bg-[#FFB300] transition-colors"
          >
            Manage Books
          </NavLink>
          <NavLink
            to="/admin/orders"
            className="px-3 py-1.5 bg-[#212121] text-[#FFC107] rounded-lg text-sm font-medium hover:bg-[#424242] transition-colors"
          >
            View All Orders
          </NavLink>
        </div>
      </motion.div>

      {/* Main Content */}
      <motion.div
        className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6"
        variants={cardVariants}
        initial="initial"
        animate="animate"
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        {/* Metrics Sidebar */}
        <div className="lg:col-span-1 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-[#212121] mb-4 flex items-center gap-2">
            <Book size={20} className="text-[#FFC107]" /> Key Metrics
          </h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Book size={18} className="text-[#FFC107]" />
              <div>
                <p className="text-sm font-medium text-[#212121]">Total Books</p>
                <p className="text-lg font-bold text-[#212121]">{metrics.totalBooks}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ShoppingCart size={18} className="text-[#FFC107]" />
              <div>
                <p className="text-sm font-medium text-[#212121]">Total Orders</p>
                <p className="text-lg font-bold text-[#212121]">{metrics.totalOrders}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Package size={18} className="text-[#FFC107]" />
              <div>
                <p className="text-sm font-medium text-[#212121]">Low Stock Books</p>
                <p className="text-lg font-bold text-[#212121]">{metrics.lowStockBooks}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Users size={18} className="text-[#FFC107]" />
              <div>
                <p className="text-sm font-medium text-[#212121]">Total Users</p>
                <p className="text-lg font-bold text-[#212121]">{metrics.totalUsers}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Landmark size={18} className="text-[#FFC107]" />
              <div>
                <p className="text-sm font-medium text-[#212121]">Total Revenue</p>
                <p className="text-lg font-bold text-[#212121]">
                  {Number(metrics.totalRevenue).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#212121] flex items-center gap-2">
              <ShoppingCart size={20} className="text-[#FFC107]" /> Recent Orders
            </h2>
            <NavLink
              to="/admin/orders"
              className="text-sm text-[#FFC107] hover:underline"
            >
              View All
            </NavLink>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-[#616161]">No recent orders found.</p>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <motion.div
                  key={order.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex justify-between items-center">
                    <div className="text-sm">
                      <p className="font-semibold text-[#212121]">Order #{order.id}</p>
                      <p className="text-[#616161]">
                        Total: {Number(order.total).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}
                      </p>
                      <p className="text-[#616161]">
                        Placed: {new Date(order.created_at).toLocaleDateString()}
                      </p>
                      <p className="text-[#616161]">
                        Status:{' '}
                        <span
                          className={`capitalize ${
                            order.status === 'paid'
                              ? 'text-green-600'
                              : order.status === 'pending'
                              ? 'text-[#FFC107]'
                              : 'text-red-600'
                          }`}
                        >
                          {order.status}
                        </span>
                      </p>
                    </div>
                    <NavLink
                      to="/admin/orders"
                      state={{ orderId: order.id }}
                      className="text-[#FFC107] hover:underline text-sm"
                    >
                      View Details
                    </NavLink>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}