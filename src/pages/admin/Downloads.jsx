import { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Download, Search, Eye, X, ChevronUp, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminDownloads() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notification, setNotification] = useState(null);
  const [downloads, setDownloads] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [filters, setFilters] = useState({ start_date: '', end_date: '', search: '' });
  const [sort, setSort] = useState({ field: 'downloaded_at', order: 'desc' });
  const [modalState, setModalState] = useState({ type: null, download: null, loading: false });
  const [backendError, setBackendError] = useState(null);
  const modalRef = useRef(null);
  const errorRef = useRef(null);
  const navigate = useNavigate();

  // Check authentication and fetch downloads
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
          setNotification({ type: 'error', message: 'Please log in to access the admin downloads page' });
          navigate('/admin-login');
        } else {
          fetchDownloads();
        }
      } catch (err) {
        setNotification({ type: 'error', message: 'An error occurred while checking authentication' });
        console.error(err);
      }
    };

    checkAuth();
  }, [navigate]);

  // Fetch downloads
  const fetchDownloads = async () => {
    try {
      const query = new URLSearchParams({
        page,
        limit,
        start_date: filters.start_date,
        end_date: filters.end_date,
        search: filters.search,
        sort: sort.field,
        order: sort.order,
      }).toString();
      const response = await fetch(`/api/admin/downloads/list.php?${query}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch downloads');
      const data = await response.json();
      if (data.success) {
        setDownloads(data.downloads || []);
        setTotal(data.total || 0);
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to load downloads' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while loading downloads' });
      console.error(err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) fetchDownloads();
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
    fetchDownloads();
  };

  // Handle sorting
  const handleSort = (field) => {
    setSort({
      field,
      order: sort.field === field && sort.order === 'asc' ? 'desc' : 'asc',
    });
  };

  // Fetch download details for view modal
  const fetchDownloadDetails = async (download_id) => {
    try {
      setModalState((prev) => ({ ...prev, loading: true }));
      const response = await fetch(`/api/admin/downloads/get.php?download_id=${download_id}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch download details');
      const data = await response.json();
      if (data.success && data.download) {
        setModalState((prev) => ({ ...prev, download: data.download, loading: false }));
      } else {
        setBackendError(data.message || 'Failed to load download details');
        setModalState((prev) => ({ ...prev, loading: false }));
      }
    } catch (err) {
      setBackendError('An error occurred while loading download details');
      setModalState((prev) => ({ ...prev, loading: false }));
      console.error(err);
    }
  };

  // Handle modal open/close
  const openModal = (type, download = null) => {
    setModalState({ type, download, loading: false });
    setBackendError(null);
    if (type === 'view' && download?.id) {
      fetchDownloadDetails(download.id);
    }
  };

  const closeModal = () => {
    setModalState({ type: null, download: null, loading: false });
    setBackendError(null);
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
          <h1 className="text-2xl font-bold text-[#212121]">Manage Downloads</h1>
          <p className="text-sm text-[#616161]">
            <NavLink to="/" className="text-[#FFC107] hover:underline">Home</NavLink> &gt;{' '}
            <NavLink to="/admin/dashboard" className="text-[#FFC107] hover:underline">Admin Dashboard</NavLink> &gt; Downloads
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

        {/* Downloads List */}
        <div className="lg:col-span-3 bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#212121] flex items-center gap-2">
              <Download size={20} className="text-[#FFC107]" /> Downloads ({total})
            </h2>
            <div className="flex gap-2 text-sm">
              <button
                onClick={() => handleSort('id')}
                className="flex items-center gap-1 text-[#616161] hover:text-[#FFC107]"
              >
                Sort by ID {sort.field === 'id' && (sort.order === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </button>
              <button
                onClick={() => handleSort('downloaded_at')}
                className="flex items-center gap-1 text-[#616161] hover:text-[#FFC107]"
              >
                Sort by Date {sort.field === 'downloaded_at' && (sort.order === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </button>
            </div>
          </div>
          {downloads.length === 0 ? (
            <p className="text-sm text-[#616161]">No downloads found.</p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {downloads.map((download) => (
                  <motion.div
                    key={download.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="flex justify-between items-start">
                      <div className="text-sm">
                        <p className="font-semibold text-[#212121]">Download #{download.id}</p>
                        <p className="text-[#616161]">Order ID: {download.order_id}</p>
                        <p className="text-[#616161]">Book: {download.book_title} ({download.sku})</p>
                        <p className="text-[#616161]">Customer: {download.customer_name}</p>
                        <p className="text-[#616161]">
                          Downloaded: {new Date(download.downloaded_at).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        onClick={() => openModal('view', { id: download.id })}
                        className="p-1 text-[#FFC107] hover:text-[#FFB300]"
                        title="View Download"
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-3">
                <p className="text-sm text-[#616161]">
                  Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} downloads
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
                className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden"
                ref={modalRef}
              >
                {/* Sticky Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10 flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-[#212121]">
                    Download #{modalState.download?.id || 'Details'}
                  </h3>
                  <button
                    onClick={closeModal}
                    className="p-1 text-[#616161] hover:text-[#212121]"
                    aria-label="Close download details modal"
                  >
                    <X size={16} />
                  </button>
                </div>
                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto px-6 py-4">
                  {modalState.loading ? (
                    <div className="flex justify-center items-center h-32">
                      <p className="text-sm text-[#616161]">Loading download details...</p>
                    </div>
                  ) : backendError ? (
                    <div
                      ref={errorRef}
                      className="mb-3 p-3 bg-red-100 text-red-800 rounded-lg text-sm"
                    >
                      {backendError}
                    </div>
                  ) : modalState.download ? (
                    <div className="space-y-3 text-sm">
                      <img
                        src={`/api/images/book-cover/${modalState.download.book_id}.png`}
                        alt={modalState.download.book_title || 'Book'}
                        className="w-24 h-36 object-cover rounded-md mb-3"
                        onError={(e) => (e.target.src = '/placeholder-book-cover.png')}
                      />
                      <p><strong className="text-[#212121]">Download ID:</strong> {modalState.download.id}</p>
                      <p><strong className="text-[#212121]">Order ID:</strong> {modalState.download.order_id}</p>
                      <p><strong className="text-[#212121]">Book:</strong> {modalState.download.book_title} ({modalState.download.sku})</p>
                      <p><strong className="text-[#212121]">Customer:</strong> {modalState.download.customer_name || '-'}</p>
                      <p><strong className="text-[#212121]">Order Date:</strong> {new Date(modalState.download.order_date).toLocaleString()}</p>
                      <p><strong className="text-[#212121]">Order Total:</strong>{' '}
                        {Number(modalState.download.order_total).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}
                      </p>
                      <p><strong className="text-[#212121]">Order Status:</strong>{' '}
                        <span className={`capitalize ${
                          modalState.download.order_status === 'paid' ? 'text-green-600' :
                          modalState.download.order_status === 'pending' ? 'text-[#FFC107]' :
                          'text-red-600'
                        }`}>
                          {modalState.download.order_status || '-'}
                        </span>
                      </p>
                      <p><strong className="text-[#212121]">Downloaded At:</strong> {new Date(modalState.download.downloaded_at).toLocaleString()}</p>
                    </div>
                  ) : (
                    <p className="text-sm text-[#616161] text-center">No download details available.</p>
                  )}
                </div>
                {/* Sticky Footer */}
                <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end">
                  <button
                    onClick={closeModal}
                    className="px-4 py-2 bg-[#212121] text-[#FFC107] rounded-lg text-sm hover:bg-[#424242] transition-colors"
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