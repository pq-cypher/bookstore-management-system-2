import { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Package, Search, Plus, Eye, X, ChevronUp, ChevronDown, Edit } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminInventory() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notification, setNotification] = useState(null);
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [filters, setFilters] = useState({ book_id: '', change_type: '', start_date: '', end_date: '' });
  const [sort, setSort] = useState({ field: 'changed_at', order: 'desc' });
  const [modalState, setModalState] = useState({ type: null, book: null, loading: false });
  const [formData, setFormData] = useState({ book_id: '', quantity: '', change_type: 'add', note: '' });
  const [formErrors, setFormErrors] = useState({});
  const [backendError, setBackendError] = useState(null);
  const [books, setBooks] = useState([]);
  const modalRef = useRef(null);
  const errorRef = useRef(null);
  const navigate = useNavigate();

  // Fetch books for dropdown and check authentication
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
          setNotification({ type: 'error', message: 'Please log in to access the admin inventory page' });
          navigate('/admin-login');
        } else {
          fetchBooks();
          fetchLogs();
        }
      } catch (err) {
        setNotification({ type: 'error', message: 'An error occurred while checking authentication' });
        console.error(err);
      }
    };

    const fetchBooks = async () => {
      try {
        const response = await fetch('/api/books/list.php?limit=1000', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        if (!response.ok) throw new Error('Failed to fetch books');
        const data = await response.json();
        if (data.success) {
          setBooks(data.books || []);
        } else {
          setNotification({ type: 'error', message: data.message || 'Failed to load books' });
        }
      } catch (err) {
        setNotification({ type: 'error', message: 'An error occurred while loading books' });
        console.error(err);
      }
    };

    checkAuth();
  }, [navigate]);

  // Fetch inventory logs
  const fetchLogs = async () => {
    try {
      const query = new URLSearchParams({
        page,
        limit,
        book_id: filters.book_id,
        change_type: filters.change_type,
        start_date: filters.start_date,
        end_date: filters.end_date,
        sort: sort.field,
        order: sort.order,
      }).toString();
      const response = await fetch(`/api/inventory/logs.php?${query}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch logs');
      const data = await response.json();
      if (data.success) {
        setLogs(data.logs || []);
        setTotal(data.total || 0);
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to load inventory logs' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while loading inventory logs' });
      console.error(err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) fetchLogs();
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
    fetchLogs();
  };

  // Handle sorting
  const handleSort = (field) => {
    setSort({
      field,
      order: sort.field === field && sort.order === 'asc' ? 'desc' : 'asc',
    });
  };

  // Fetch book details for view modal
  const fetchBookDetails = async (book_id) => {
    try {
      setModalState((prev) => ({ ...prev, loading: true }));
      const response = await fetch(`/api/books/get.php?id=${book_id}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch book details');
      const data = await response.json();
      if (data.success && data.book) {
        setModalState((prev) => ({ ...prev, book: data.book, loading: false }));
      } else {
        setBackendError(data.message || 'Failed to load book details');
        setModalState((prev) => ({ ...prev, loading: false }));
      }
    } catch (err) {
      setBackendError('An error occurred while loading book details');
      setModalState((prev) => ({ ...prev, loading: false }));
      console.error(err);
    }
  };

  // Handle modal open/close
  const openModal = (type, book = null) => {
    setModalState({ type, book, loading: false });
    setFormErrors({});
    setBackendError(null);
    if (type === 'update') {
      setFormData({ book_id: '', quantity: '', change_type: 'add', note: '' });
    } else if (type === 'view' && book?.id) {
      fetchBookDetails(book.id);
    }
  };

  const closeModal = () => {
    setModalState({ type: null, book: null, loading: false });
    setFormErrors({});
    setBackendError(null);
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormErrors({ ...formErrors, [e.target.name]: '' });
  };

  // Validate form
  const validateForm = (data) => {
    const errors = {};
    if (!data.book_id) errors.book_id = 'Book is required';
    if (!data.quantity || data.quantity <= 0) errors.quantity = 'Quantity must be greater than 0';
    if (!data.change_type) errors.change_type = 'Change type is required';
    return errors;
  };

  // Handle stock update submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      const response = await fetch('/api/inventory/update.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'Stock updated successfully' });
        closeModal();
        fetchLogs();
      } else {
        setBackendError(data.message || 'Failed to update stock');
      }
    } catch (err) {
      setBackendError('An error occurred while updating stock');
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
          <h1 className="text-2xl font-bold text-[#212121]">Manage Inventory</h1>
          <p className="text-sm text-[#616161]">
            <NavLink to="/" className="text-[#FFC107] hover:underline">Home</NavLink> &gt;{' '}
            <NavLink to="/admin/dashboard" className="text-[#FFC107] hover:underline">Admin Dashboard</NavLink> &gt; Inventory
          </p>
        </div>
        <button
          onClick={() => openModal('update')}
          className="px-4 py-2 bg-[#FFC107] text-[#212121] rounded-lg text-sm font-medium hover:bg-[#FFB300] transition-colors flex items-center gap-2"
        >
          <Plus size={16} />
          Update Stock
        </button>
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
              <label htmlFor="book_id" className="block text-sm font-medium text-[#212121]">Book</label>
              <select
                id="book_id"
                name="book_id"
                value={filters.book_id}
                onChange={handleFilterChange}
                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
              >
                <option value="">All Books</option>
                {books.map((book) => (
                  <option key={book.id} value={book.id}>
                    {book.title} ({book.sku})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="change_type" className="block text-sm font-medium text-[#212121]">Change Type</label>
              <select
                id="change_type"
                name="change_type"
                value={filters.change_type}
                onChange={handleFilterChange}
                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
              >
                <option value="">All Types</option>
                <option value="add">Add</option>
                <option value="remove">Remove</option>
                <option value="update">Update</option>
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
            <button
              type="submit"
              className="w-full px-4 py-2 bg-[#212121] text-[#FFC107] rounded-lg text-sm font-medium hover:bg-[#424242] transition-colors flex items-center justify-center gap-2"
            >
              <Search size={16} />
              Search
            </button>
          </form>
        </div>

        {/* Inventory Logs List */}
        <div className="lg:col-span-3 bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#212121] flex items-center gap-2">
              <Package size={20} className="text-[#FFC107]" /> Inventory Logs ({total})
            </h2>
            <div className="flex gap-2 text-sm">
              <button
                onClick={() => handleSort('quantity_changed')}
                className="flex items-center gap-1 text-[#616161] hover:text-[#FFC107]"
              >
                Sort by Quantity {sort.field === 'quantity_changed' && (sort.order === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </button>
              <button
                onClick={() => handleSort('changed_at')}
                className="flex items-center gap-1 text-[#616161] hover:text-[#FFC107]"
              >
                Sort by Date {sort.field === 'changed_at' && (sort.order === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </button>
            </div>
          </div>
          {logs.length === 0 ? (
            <p className="text-sm text-[#616161]">No inventory logs found.</p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {logs.map((log) => (
                  <motion.div
                    key={log.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="flex justify-between items-start">
                      <div className="text-sm">
                        <p className="font-semibold text-[#212121]">{log.title} ({log.sku})</p>
                        <p className="text-[#616161]">Admin: {log.admin_name || '-'}</p>
                        <p className="text-[#616161]">
                          Change Type: <span className="capitalize">{log.change_type}</span>
                        </p>
                        <p className="text-[#616161]">Quantity: {log.quantity_changed}</p>
                        <p className="text-[#616161]">Note: {log.note || '-'}</p>
                        <p className="text-[#616161]">
                          Date: {new Date(log.changed_at).toLocaleString()}
                        </p>
                      </div>
                      <button
                        onClick={() => openModal('view', { id: log.book_id })}
                        className="p-1 text-[#FFC107] hover:text-[#FFB300]"
                        title="View Book"
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-3">
                <p className="text-sm text-[#616161]">
                  Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} logs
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

      {/* Modals */}
      <AnimatePresence>
        {modalState.type && (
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
                {/* Update Stock Modal */}
                {modalState.type === 'update' && (
                  <>
                    <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10 flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-[#212121]">Update Stock</h3>
                      <button
                        onClick={closeModal}
                        className="p-1 text-[#616161] hover:text-[#212121]"
                        aria-label="Close modal"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto px-6 py-4">
                      {backendError && (
                        <div
                          ref={errorRef}
                          className="mb-3 p-3 bg-red-100 text-red-800 rounded-lg text-sm"
                        >
                          {backendError}
                        </div>
                      )}
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                          <label htmlFor="book_id" className="block text-sm font-medium text-[#212121]">Book</label>
                          <select
                            id="book_id"
                            name="book_id"
                            value={formData.book_id}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                            required
                          >
                            <option value="">Select a book</option>
                            {books.map((book) => (
                              <option key={book.id} value={book.id}>
                                {book.title} ({book.sku})
                              </option>
                            ))}
                          </select>
                          {formErrors.book_id && (
                            <p className="mt-1 text-xs text-red-600">{formErrors.book_id}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="change_type" className="block text-sm font-medium text-[#212121]">Change Type</label>
                          <select
                            id="change_type"
                            name="change_type"
                            value={formData.change_type}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                            required
                          >
                            <option value="add">Add</option>
                            <option value="remove">Remove</option>
                            <option value="update">Update</option>
                          </select>
                          {formErrors.change_type && (
                            <p className="mt-1 text-xs text-red-600">{formErrors.change_type}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="quantity" className="block text-sm font-medium text-[#212121]">Quantity</label>
                          <input
                            type="number"
                            id="quantity"
                            name="quantity"
                            value={formData.quantity}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                            min="1"
                            required
                          />
                          {formErrors.quantity && (
                            <p className="mt-1 text-xs text-red-600">{formErrors.quantity}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="note" className="block text-sm font-medium text-[#212121]">Note</label>
                          <textarea
                            id="note"
                            name="note"
                            value={formData.note}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                            rows="4"
                          />
                        </div>
                        <div className="flex justify-end gap-3 pt-4">
                          <button
                            type="button"
                            onClick={closeModal}
                            className="px-4 py-2 bg-[#212121] text-[#FFC107] rounded-lg text-sm hover:bg-[#424242] transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-2 bg-[#FFC107] text-[#212121] rounded-lg text-sm hover:bg-[#FFB300] transition-colors"
                          >
                            Update Stock
                          </button>
                        </div>
                      </form>
                    </div>
                  </>
                )}
                {/* View Book Modal */}
                {modalState.type === 'view' && (
                  <>
                    <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10 flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-[#212121]">Book Details</h3>
                      <button
                        onClick={closeModal}
                        className="p-1 text-[#616161] hover:text-[#212121]"
                        aria-label="Close modal"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto px-6 py-4">
                      {modalState.loading ? (
                        <p className="text-sm text-[#616161]">Loading book details...</p>
                      ) : backendError ? (
                        <div
                          ref={errorRef}
                          className="mb-3 p-3 bg-red-100 text-red-800 rounded-lg text-sm"
                        >
                          {backendError}
                        </div>
                      ) : modalState.book ? (
                        <div className="space-y-3 text-sm">
                          <img
                            src={`/api/images/book-cover/${modalState.book.id}.png`}
                            alt={modalState.book.title || 'Book'}
                            className="w-24 h-36 object-cover rounded-md mb-3"
                            onError={(e) => (e.target.src = `/api/images/book-cover/default.png`)}
                          />
                          <p><strong className="text-[#212121]">SKU:</strong> {modalState.book.sku || '-'}</p>
                          <p><strong className="text-[#212121]">Title:</strong> {modalState.book.title || '-'}</p>
                          <p><strong className="text-[#212121]">Author:</strong> {modalState.book.author || '-'}</p>
                          <p><strong className="text-[#212121]">Genre:</strong> {modalState.book.genre || '-'}</p>
                          <p><strong className="text-[#212121]">ISBN:</strong> {modalState.book.isbn || '-'}</p>
                          <p><strong className="text-[#212121]">Physical Price:</strong>{' '}
                            {modalState.book.physical_price
                              ? Number(modalState.book.physical_price).toLocaleString('en-NG', {
                                  style: 'currency',
                                  currency: 'NGN',
                                })
                              : '-'}
                          </p>
                          <p><strong className="text-[#212121]">Softcopy Price:</strong>{' '}
                            {modalState.book.softcopy_price
                              ? Number(modalState.book.softcopy_price).toLocaleString('en-NG', {
                                  style: 'currency',
                                  currency: 'NGN',
                                })
                              : '-'}
                          </p>
                          <p><strong className="text-[#212121]">Stock:</strong> {modalState.book.stock || 0}</p>
                          <p><strong className="text-[#212121]">Type:</strong> <span className="capitalize">{modalState.book.type || '-'}</span></p>
                          <p><strong className="text-[#212121]">Description:</strong> {modalState.book.description || '-'}</p>
                        </div>
                      ) : (
                        <p className="text-sm text-[#616161]">No book details available.</p>
                      )}
                    </div>
                    <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-between gap-3">
                      <button
                        onClick={() => navigate('/admin/books')}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 transition-colors flex items-center gap-2"
                      >
                        <Edit size={16} />
                        Edit Book
                      </button>
                      <button
                        onClick={closeModal}
                        className="px-4 py-2 bg-[#212121] text-[#FFC107] rounded-lg text-sm hover:bg-[#424242] transition-colors"
                      >
                        Close
                      </button>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}