import { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Package, Search, Eye, X, ChevronUp, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminOrders() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notification, setNotification] = useState(null);
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [filters, setFilters] = useState({ status: '', start_date: '', end_date: '', search: '' });
  const [sort, setSort] = useState({ field: 'order_date', order: 'desc' });
  const [modalState, setModalState] = useState({ type: null, order: null, loading: false });
  const [formData, setFormData] = useState({ order_id: '', status: '' });
  const [formErrors, setFormErrors] = useState({});
  const [backendError, setBackendError] = useState(null);
  const modalRef = useRef(null);
  const errorRef = useRef(null);
  const navigate = useNavigate();

  // Check authentication and fetch orders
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
          setNotification({ type: 'error', message: 'Please log in to access the admin orders page' });
          navigate('/admin-login');
        } else {
          fetchOrders();
        }
      } catch (err) {
        setNotification({ type: 'error', message: 'An error occurred while checking authentication' });
        console.error(err);
      }
    };

    checkAuth();
  }, [navigate]);

  // Fetch orders
  const fetchOrders = async () => {
    try {
      const query = new URLSearchParams({
        page,
        limit,
        status: filters.status,
        start_date: filters.start_date,
        end_date: filters.end_date,
        search: filters.search,
        sort: sort.field,
        order: sort.order,
      }).toString();
      const response = await fetch(`/api/admin/orders/list.php?${query}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch orders');
      const data = await response.json();
      if (data.success) {
        setOrders(data.orders || []);
        setTotal(data.total || 0);
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to load orders' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while loading orders' });
      console.error(err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) fetchOrders();
  }, [page, filters, sort, isAuthenticated]);

  // Clear notification after 5 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Scroll to backend error
  useEffect(() => {
    if (backendError && errorRef.current) {
      errorRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [backendError]);

  // Handle filter changes
  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchOrders();
  };

  // Handle sorting
  const handleSort = (field) => {
    setSort({
      field,
      order: sort.field === field && sort.order === 'asc' ? 'desc' : 'asc',
    });
  };

  // Fetch order details for view modal
  const fetchOrderDetails = async (order_id) => {
    try {
      setModalState((prev) => ({ ...prev, loading: true }));
      const response = await fetch(`/api/admin/orders/get.php?order_id=${order_id}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch order details');
      const data = await response.json();
      if (data.success && data.order) {
        setModalState((prev) => ({ ...prev, order: data.order, loading: false }));
        setFormData({ order_id: data.order.id, status: data.order.status });
      } else {
        setBackendError(data.message || 'Failed to load order details');
        setModalState((prev) => ({ ...prev, loading: false }));
      }
    } catch (err) {
      setBackendError('An error occurred while loading order details');
      setModalState((prev) => ({ ...prev, loading: false }));
      console.error(err);
    }
  };

  // Handle modal open/close
  const openModal = (type, order = null) => {
    setModalState({ type, order, loading: false });
    setFormErrors({});
    setBackendError(null);
    if (type === 'view' && order?.id) {
      fetchOrderDetails(order.id);
    }
  };

  const closeModal = () => {
    setModalState({ type: null, order: null, loading: false });
    setFormErrors({});
    setBackendError(null);
    setFormData({ order_id: '', status: '' });
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormErrors({ ...formErrors, [e.target.name]: '' });
  };

  // Validate form
  const validateForm = (data) => {
    const errors = {};
    if (!data.order_id) errors.order_id = 'Order ID is required';
    if (!data.status) errors.status = 'Status is required';
    return errors;
  };

  // Handle status update submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      const response = await fetch('/api/admin/orders/update.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'Order status updated successfully' });
        closeModal();
        fetchOrders();
      } else {
        setBackendError(data.message || 'Failed to update order status');
      }
    } catch (err) {
      setBackendError('An error occurred while updating order status');
      console.error(err);
    }
  };

  // Handle overlay click
  const handleOverlayClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      closeModal();
    }
  };

  // Animation variants
  const notificationVariants = {
    initial: { opacity: 0, x: '100%' },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: '100%' },
  };

  const cardVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.4, ease: 'easeOut' },
  };

  const modalVariants = {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  };

  const overlayVariants = {
    initial: { opacity: 0 },
    animate: { opacity: 0.5 },
    exit: { opacity: 0 },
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
          <h1 className="text-2xl font-bold text-[#212121]">Manage Orders</h1>
          <p className="text-sm text-[#616161]">
            <NavLink to="/" className="text-[#FFC107] hover:underline">Home</NavLink> &gt;{' '}
            <NavLink to="/admin/dashboard" className="text-[#FFC107] hover:underline">Admin Dashboard</NavLink> &gt; Orders
          </p>
        </div>
      </motion.div>

      {/* Main Content */}
      <motion.div
        className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6"
        variants={cardVariants}
        initial="initial"
        animate="animate"
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        {/* Filters Sidebar */}
        <div className="lg:col-span-1 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-[#212121] mb-4 flex items-center gap-2">
            <Search size={20} className="text-[#FFC107]" /> Filters
          </h2>
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-[#212121]">Status</label>
              <select
                id="status"
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label htmlFor="start_date" className="block text-sm font-medium text-[#212121]">Start Date</label>
              <input
                type="date"
                id="start_date"
                name="start_date"
                value={filters.start_date}
                onChange={handleFilterChange}
                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
              />
            </div>
            <div>
              <label htmlFor="end_date" className="block text-sm font-medium text-[#212121]">End Date</label>
              <input
                type="date"
                id="end_date"
                name="end_date"
                value={filters.end_date}
                onChange={handleFilterChange}
                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
              />
            </div>
            <div>
              <label htmlFor="search" className="block text-sm font-medium text-[#212121]">Customer</label>
              <input
                type="text"
                id="search"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search by customer name"
                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
              />
            </div>
            <button
              type="submit"
              className="w-full px-4 py-2 bg-[#212121] text-[#FFC107] rounded-lg text-sm font-medium hover:bg-[#424242] transition-colors flex items-center justify-center gap-2"
            >
              <Search size={16} />
              Search
            </button>
          </form>
        </div>

        {/* Orders List */}
        <div className="lg:col-span-3 bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#212121] flex items-center gap-2">
              <Package size={20} className="text-[#FFC107]" /> Orders ({total})
            </h2>
            <div className="flex gap-2 text-sm">
              <button
                onClick={() => handleSort('id')}
                className="flex items-center gap-1 text-[#616161] hover:text-[#FFC107]"
              >
                Sort by ID {sort.field === 'id' && (sort.order === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </button>
              <button
                onClick={() => handleSort('order_date')}
                className="flex items-center gap-1 text-[#616161] hover:text-[#FFC107]"
              >
                Sort by Date {sort.field === 'order_date' && (sort.order === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </button>
            </div>
          </div>
          {orders.length === 0 ? (
            <p className="text-sm text-[#616161]">No orders found.</p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {orders.map((order) => (
                  <motion.div
                    key={order.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="flex justify-between items-start">
                      <div className="text-sm">
                        <p className="font-semibold text-[#212121]">Order #{order.id}</p>
                        <p className="text-[#616161]">Customer: {order.customer_name}</p>
                        <p className="text-[#616161]">
                          Date: {new Date(order.order_date).toLocaleDateString()}
                        </p>
                        <p className="text-[#616161]">
                          Total: {Number(order.total).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}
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
                      <button
                        onClick={() => openModal('view', { id: order.id })}
                        className="p-1 text-[#FFC107] hover:text-[#FFB300]"
                        title="View Order"
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-3">
                <p className="text-sm text-[#616161]">
                  Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} orders
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 bg-[#212121] text-[#FFC107] rounded-lg text-sm disabled:opacity-50 hover:bg-[#424242] transition-colors"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page * limit >= total}
                    className="px-4 py-2 bg-[#212121] text-[#FFC107] rounded-lg text-sm disabled:opacity-50 hover:bg-[#424242] transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {modalState.type === 'view' && (
          <>
            <motion.div
              className="fixed inset-0 bg-[#212121] z-50"
              variants={overlayVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              onClick={handleOverlayClick}
            />
            <motion.div
              className="fixed inset-0 flex items-center justify-center z-50 px-4"
              variants={modalVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
            >
              <div
                className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
                ref={modalRef}
              >
                {/* Sticky Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10 flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-[#212121]">
                    Order #{modalState.order?.id || 'Details'}
                  </h3>
                  <button
                    onClick={closeModal}
                    className="p-1 text-[#616161] hover:text-[#212121]"
                    aria-label="Close order details modal"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto px-6 py-6">
                  {modalState.loading ? (
                    <div className="flex justify-center items-center h-32">
                      <p className="text-sm text-[#616161]">Loading order details...</p>
                    </div>
                  ) : backendError ? (
                    <div
                      ref={errorRef}
                      className="mb-4 p-4 bg-red-100 text-red-800 rounded-lg text-sm"
                    >
                      {backendError}
                    </div>
                  ) : modalState.order ? (
                    <div className="space-y-6 text-sm">
                      {/* Order Information */}
                      <div className="border-b border-gray-200 pb-4">
                        <h4 className="text-base font-medium text-[#212121] mb-3">Order Information</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <p className="text-[#616161]"><strong className="text-[#212121]">Order ID:</strong> {modalState.order.id}</p>
                            <p className="text-[#616161]"><strong className="text-[#212121]">Customer:</strong> {modalState.order.customer_name || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-[#616161]">
                              <strong className="text-[#212121]">Date:</strong> {new Date(modalState.order.order_date).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}
                            </p>
                            <p className="text-[#616161]">
                              <strong className="text-[#212121]">Total:</strong> {Number(modalState.order.total).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}
                            </p>
                            <p className="text-[#616161]">
                              <strong className="text-[#212121]">Status:</strong>{' '}
                              <span
                                className={`capitalize ${
                                  modalState.order.status === 'paid' ? 'text-green-600' :
                                  modalState.order.status === 'pending' ? 'text-[#FFC107]' :
                                  'text-red-600'
                                }`}
                              >
                                {modalState.order.status || 'N/A'}
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="border-b border-gray-200 pb-4">
                        <h4 className="text-base font-medium text-[#212121] mb-3">Items</h4>
                        {modalState.order.items && modalState.order.items.length > 0 ? (
                          <div className="space-y-4">
                            {modalState.order.items.map((item) => (
                              <div
                                key={`${item.id}-${item.format}`}
                                className="flex items-start gap-4 border-b border-gray-100 pb-4 last:border-b-0"
                              >
                                <img
                                  src={`/api/images/book-cover/${item.book_id}.png`}
                                  alt={item.title}
                                  className="w-16 h-24 object-contain rounded border border-gray-200"
                                  onError={(e) => { e.target.src = '/placeholder-book-cover.png'; }}
                                />
                                <div className="flex-1">
                                  <p className="text-[#212121] font-medium">{item.title} ({item.sku})</p>
                                  <p className="text-[#616161] capitalize">Format: {item.format}</p>
                                  <p className="text-[#616161]">Quantity: {item.quantity}</p>
                                  <p className="text-[#616161]">
                                    Unit Price: {Number(item.unit_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[#616161] italic">No items found.</p>
                        )}
                      </div>

                      {/* Pickups */}
                      <div className="border-b border-gray-200 pb-4">
                        <h4 className="text-base font-medium text-[#212121] mb-3">Pickups</h4>
                        {modalState.order.pickups && modalState.order.pickups.length > 0 ? (
                          <div className="space-y-4">
                            {modalState.order.pickups.map((pickup) => (
                              <div
                                key={`${pickup.id}-${pickup.book_id}`}
                                className="flex items-start gap-4 border-b border-gray-100 pb-4 last:border-b-0"
                              >
                                <img
                                  src={`/api/images/book-cover/${pickup.book_id}.png`}
                                  alt={pickup.title}
                                  className="w-16 h-24 object-contain rounded border border-gray-200"
                                  onError={(e) => { e.target.src = '/placeholder-book-cover.png'; }}
                                />
                                <div className="flex-1">
                                  <p className="text-[#212121] font-medium">{pickup.title} ({pickup.sku})</p>
                                  <p className="text-[#616161]">
                                    Status:{' '}
                                    <span className={pickup.picked_up ? 'text-green-600' : 'text-[#FFC107]'}>
                                      {pickup.picked_up ? 'Picked Up' : 'Not Picked Up'}
                                    </span>
                                  </p>
                                  {pickup.picked_up && pickup.picked_up_at && (
                                    <p className="text-[#616161]">
                                      Picked Up At: {new Date(pickup.picked_up_at).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}
                                    </p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[#616161] italic">No pickups scheduled.</p>
                        )}
                      </div>

                      {/* Downloads */}
                      <div className="border-b border-gray-200 pb-4">
                        <h4 className="text-base font-medium text-[#212121] mb-3">Downloads</h4>
                        {modalState.order.downloads && modalState.order.downloads.length > 0 ? (
                          <div className="space-y-4">
                            {modalState.order.downloads.map((download) => (
                              <div
                                key={`${download.id}-${download.book_id}`}
                                className="flex items-start gap-4 border-b border-gray-100 pb-4 last:border-b-0"
                              >
                                <img
                                  src={`/api/images/book-cover/${download.book_id}.png`}
                                  alt={download.title}
                                  className="w-16 h-24 object-contain rounded border border-gray-200"
                                  onError={(e) => { e.target.src = '/placeholder-book-cover.png'; }}
                                />
                                <div className="flex-1">
                                  <p className="text-[#212121] font-medium">{download.title} ({download.sku})</p>
                                  <p className="text-[#616161]">
                                    Downloaded At: {new Date(download.downloaded_at).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[#616161] italic">No downloads recorded.</p>
                        )}
                      </div>

                      {/* Update Status Form */}
                      <div>
                        <h4 className="text-base font-medium text-[#212121] mb-3">Update Order Status</h4>
                        <div className="flex flex-col sm:flex-row gap-4">
                          <div className="flex-1">
                            <label
                              htmlFor="status"
                              className="block text-sm font-medium text-[#212121] mb-1"
                            >
                              Status
                            </label>
                            <select
                              id="status"
                              name="status"
                              value={formData.status}
                              onChange={handleInputChange}
                              className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                              aria-required="true"
                              aria-describedby="status-error"
                            >
                              <option value="">Select status</option>
                              <option value="pending">Pending</option>
                              <option value="paid">Paid</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                            {formErrors.status && (
                              <p id="status-error" className="mt-1 text-xs text-red-600">{formErrors.status}</p>
                            )}
                          </div>
                          <div className="self-end">
                            <button
                              onClick={handleSubmit}
                              className="px-4 py-2 bg-[#FFC107] text-[#212121] rounded-lg text-sm hover:bg-[#FFB300] transition-colors disabled:bg-[#FFB300]/50 disabled:cursor-not-allowed"
                              disabled={modalState.loading}
                              aria-label="Update order status"
                            >
                              Update
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-[#616161] text-center">No order details available.</p>
                  )}
                </div>

                {/* Sticky Footer */}
                <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end">
                  <button
                    onClick={closeModal}
                    className="px-4 py-2 bg-[#212121] text-[#FFC107] rounded-lg text-sm hover:bg-[#424242] transition-colors"
                    aria-label="Close order details modal"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}