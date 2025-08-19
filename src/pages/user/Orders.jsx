import { useState, useEffect, useContext, useRef } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Package, ArrowRight, X, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import UserContext from '../../contexts/UserContext.js';

export default function UserOrders() {
  const { setWishlistItemsCount, setCartItemsCount } = useContext(UserContext);
  const [orders, setOrders] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notification, setNotification] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit] = useState(10);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  const modalRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const orderId = location.state?.orderId;

  // Fetch orders and check authentication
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
          setNotification({ type: 'error', message: 'Please log in to view your orders' });
          navigate('/user-login');
        } else {
          fetchOrders();
        }
      } catch (err) {
        setNotification({ type: 'error', message: 'An error occurred while checking authentication' });
        console.error(err);
      }
    };

    const fetchOrders = async () => {
      try {
        const query = new URLSearchParams({
          page: page,
          limit: limit,
          ...(statusFilter !== 'all' && { status: statusFilter }),
        }).toString();
        const response = await fetch(`/api/orders/list.php?${query}`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        if (!response.ok) throw new Error('Failed to fetch orders');
        const data = await response.json();
        if (data.success) {
          setOrders(data.orders || []);
          setTotalPages(Math.ceil(data.total / limit) || 1);
        } else {
          setNotification({ type: 'error', message: data.message || 'Failed to load orders' });
        }
      } catch (err) {
        setNotification({ type: 'error', message: 'An error occurred while loading orders' });
        console.error(err);
      }
    };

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
          const totalQuantity = cartData.items.reduce((sum, item) => sum + parseInt(item.quantity || 1), 0);
          setCartItemsCount(totalQuantity);
        }
      } catch (err) {
        console.error(err);
      }
    };

    checkAuth();
    fetchCounts();
  }, [page, statusFilter, navigate, setWishlistItemsCount, setCartItemsCount]);

  // Handle orderId from location.state
  useEffect(() => {
    if (orderId && isAuthenticated) {
      const fetchOrderById = async () => {
        try {
          const response = await fetch(`/api/orders/list.php?order_id=${orderId}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
          });
          if (!response.ok) throw new Error('Failed to fetch order');
          const data = await response.json();
          if (data.success && data.order) {
            setSelectedOrder(data.order);
            setOrderItems(data.order.items || []);
          } else {
            setNotification({ type: 'error', message: data.message || 'Order not found' });
          }
        } catch (err) {
          setNotification({ type: 'error', message: 'An error occurred while loading order details' });
          console.error(err);
        }
      };
      fetchOrderById();
    }
  }, [orderId, isAuthenticated]);

  // Clear notification after 5 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Fetch order details
  const fetchOrderDetails = async (orderId) => {
    try {
      const response = await fetch(`/api/orders/list.php?order_id=${orderId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch order details');
      const data = await response.json();
      if (data.success && data.order) {
        setOrderItems(data.order.items || []);
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to load order details' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while loading order details' });
      console.error(err);
    }
  };

  // Handle view details
  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    fetchOrderDetails(order.id);
  };

  // Handle modal close
  const handleCloseModal = () => {
    setSelectedOrder(null);
    setOrderItems([]);
    navigate(location.pathname, { replace: true });
  };

  // Handle click outside modal
  const handleOverlayClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      handleCloseModal();
    }
  };

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  // Handle status filter change
  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(1);
  };

  // Handle download
  const handleDownload = async (orderId, bookId) => {
    try {
      const response = await fetch(`/api/user/downloads/get.php?order_id=${orderId}&book_id=${bookId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to initiate download');
      }
      const url = `/api/softcopy/${bookId}.pdf`;
      const link = document.createElement('a');
      link.href = url;
      link.download = `${bookId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setNotification({ type: 'success', message: 'Download started' });
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'An error occurred while initiating download' });
      console.error('Download error:', err);
    }
  };

  // Animation variants
  const containerVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  };

  const notificationVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
  };

  const modalVariants = {
    initial: { opacity: 0, y: '100%' },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: '100%' },
  };

  return (
    <div className="min-h-screen bg-[#fff8e1] py-10 px-4 sm:px-6 lg:px-8">
      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-md z-50 p-4 rounded-lg shadow-lg flex items-center justify-between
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

      {/* Top Navigation and Filter */}
      <motion.div
        className="max-w-7xl mx-auto mb-8 bg-white rounded-lg shadow-md p-6"
        variants={containerVariants}
        initial="initial"
        animate="animate"
      >
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <Package size={24} className="text-[#FFC107]" />
            <h1 className="text-2xl font-bold text-[#212121]">Your Orders</h1>
          </div>
          <div className="flex items-center gap-4">
            <NavLink
              to="/"
              className="text-sm text-[#FFC107] hover:underline font-medium"
              aria-label="Back to home"
            >
              Home
            </NavLink>
            <select
              value={statusFilter}
              onChange={handleStatusFilterChange}
              className="py-2 px-4 border border-[#FFC107] rounded-lg text-sm text-[#212121] focus:ring-2 focus:ring-[#FFC107] focus:border-[#FFC107] outline-none"
              aria-label="Filter orders by status"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* Orders Grid */}
      <motion.div
        className="max-w-7xl mx-auto"
        variants={containerVariants}
        initial="initial"
        animate="animate"
        transition={{ delay: 0.1 }}
      >
        {isAuthenticated && orders.length === 0 && !notification && (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-lg text-[#616161]">
              No orders yet.{' '}
              <NavLink to="/books" className="text-[#FFC107] hover:underline font-medium">
                Start shopping
              </NavLink>{' '}
              to place an order!
            </p>
          </div>
        )}
        {orders.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {orders.map((order) => (
              <motion.div
                key={order.id}
                className="bg-white rounded-lg shadow-md p-5 hover:shadow-xl transition-shadow"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex flex-col gap-3">
                  <div>
                    <p className="text-base font-semibold text-[#212121]">
                      Order #{order.id}
                    </p>
                    <p className="text-sm text-[#616161]">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-[#616161]">
                      Total: <span className="font-medium">{Number(order.total).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}</span>
                    </p>
                    <p className="text-sm text-[#616161] capitalize">
                      Status: 
                      <span
                        className={`ml-1 font-medium ${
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
                    onClick={() => handleViewDetails(order)}
                    className="flex items-center justify-center gap-1 px-4 py-2 text-sm text-[#212121] bg-[#FFC107] rounded-lg hover:bg-[#FFB300] transition-colors"
                    aria-label={`View details for order ${order.id}`}
                  >
                    View Order <ArrowRight size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          className="max-w-7xl mx-auto flex justify-center items-center gap-4 mt-8"
          variants={containerVariants}
          initial="initial"
          animate="animate"
          transition={{ delay: 0.2 }}
        >
          <button
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors
              ${page === 1
                ? 'bg-gray-200 text-[#616161] cursor-not-allowed'
                : 'bg-[#FFC107] text-[#212121] hover:bg-[#FFB300]'}`}
            aria-label="Previous page"
          >
            Previous
          </button>
          <span className="text-sm text-[#616161] font-medium">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors
              ${page === totalPages
                ? 'bg-gray-200 text-[#616161] cursor-not-allowed'
                : 'bg-[#FFC107] text-[#212121] hover:bg-[#FFB300]'}`}
            aria-label="Next page"
          >
            Next
          </button>
        </motion.div>
      )}

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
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
              className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl z-50 max-h-[80vh] max-w-2xl overflow-hidden lg:rounded-2xl lg:top-0 lg:m-auto"
              variants={modalVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.4 }}
              ref={modalRef}
            >
              <div className="flex flex-col h-full">
                {/* Modal Header */}
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                  <h3 className="text-lg font-bold text-[#212121]">
                    Order #{selectedOrder.id}
                  </h3>
                  <button
                    onClick={handleCloseModal}
                    className="p-2 rounded-full text-[#616161] hover:bg-gray-100 transition-colors"
                    aria-label="Close order details"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="flex-1 overflow-y-auto p-6">
                  <div className="mb-4">
                    <p className="text-sm text-[#616161]">
                      Total: <span className="font-medium">{Number(selectedOrder.total).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}</span>
                    </p>
                    <p className="text-sm text-[#616161] capitalize">
                      Status: 
                      <span
                        className={`ml-1 font-medium ${
                          selectedOrder.status === 'paid' ? 'text-green-600' :
                          selectedOrder.status === 'pending' ? 'text-[#FFC107]' :
                          'text-red-600'
                        }`}
                      >
                        {selectedOrder.status}
                      </span>
                    </p>
                    <p className="text-sm text-[#616161]">
                      Placed: {new Date(selectedOrder.created_at).toLocaleDateString()}
                    </p>
                    {selectedOrder.status === 'paid' && orderItems.some(item => item.format === 'physical') && (
                      <p className="text-sm text-[#616161] mt-2">
                        Physical books must be picked up at the bookstore. Contact us for details.
                      </p>
                    )}
                  </div>
                  {orderItems.length === 0 ? (
                    <p className="text-[#616161] text-sm">No items found for this order.</p>
                  ) : (
                    <div className="space-y-4">
                      {orderItems.map((item) => (
                        <div
                          key={`${item.book_id}-${item.format}`}
                          className="flex items-start gap-4 pb-4 border-b border-gray-200 last:border-b-0"
                        >
                          <img
                            src={`/api/images/book-cover/${item.book_id}.png`}
                            alt={item.title}
                            className="w-16 h-20 object-contain rounded"
                            onError={(e) => { e.target.src = '/placeholder-book-cover.png'; }}
                          />
                          <div className="flex-1">
                            <p className="text-base font-semibold text-[#212121]">{item.title}</p>
                            <p className="text-sm text-[#616161] capitalize">Format: {item.format}</p>
                            <p className="text-sm text-[#616161]">Quantity: {item.quantity}</p>
                            {selectedOrder.status === 'paid' && item.format === 'physical' && (
                              <p className={`text-sm font-medium ${item.picked_up ? 'text-green-600' : 'text-[#FFC107]'}`}>
                                {item.picked_up ? 'Picked Up' : 'Awaiting Pickup'}
                              </p>
                            )}
                            {selectedOrder.status === 'paid' && item.format === 'softcopy' && (
                              <button
                                onClick={() => handleDownload(selectedOrder.id, item.book_id)}
                                className="mt-2 flex items-center gap-1 px-3 py-1.5 bg-[#FFC107] text-[#212121] rounded-lg text-sm font-medium hover:bg-[#FFB300] transition-colors"
                                aria-label={`Download ${item.title} PDF`}
                              >
                                <Download size={16} /> Download
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}