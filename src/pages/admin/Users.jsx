import { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Users, Search, Eye, X, ChevronUp, ChevronDown, Trash2, Edit } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminUsers() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notification, setNotification] = useState(null);
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [filters, setFilters] = useState({ status: '', start_date: '', end_date: '', search: '' });
  const [sort, setSort] = useState({ field: 'created_at', order: 'desc' });
  const [modalState, setModalState] = useState({ type: null, user: null, loading: false });
  const [formData, setFormData] = useState({ user_id: '', full_name: '', email: '' });
  const [formErrors, setFormErrors] = useState({});
  const [backendError, setBackendError] = useState(null);
  const modalRef = useRef(null);
  const errorRef = useRef(null);
  const navigate = useNavigate();

  // Check authentication and fetch users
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
          setNotification({ type: 'error', message: 'Please log in to access the admin users page' });
          navigate('/admin-login');
        } else {
          fetchUsers();
        }
      } catch (err) {
        setNotification({ type: 'error', message: 'An error occurred while checking authentication' });
        console.error(err);
      }
    };

    checkAuth();
  }, [navigate]);

  // Fetch users
  const fetchUsers = async () => {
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
      const response = await fetch(`/api/admin/users/list.php?${query}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch users');
      const data = await response.json();
      if (data.success) {
        setUsers(data.users || []);
        setTotal(data.total || 0);
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to load users' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while loading users' });
      console.error(err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) fetchUsers();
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
    fetchUsers();
  };

  // Handle sorting
  const handleSort = (field) => {
    setSort({
      field,
      order: sort.field === field && sort.order === 'asc' ? 'desc' : 'asc',
    });
  };

  // Fetch user details for view/edit modal
  const fetchUserDetails = async (user_id) => {
    try {
      setModalState((prev) => ({ ...prev, loading: true }));
      const response = await fetch(`/api/admin/users/get.php?user_id=${user_id}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch user details');
      const data = await response.json();
      if (data.success && data.user) {
        setModalState((prev) => ({ ...prev, user: data.user, loading: false }));
        setFormData({ user_id: data.user.id, full_name: data.user.full_name, email: data.user.email });
      } else {
        setBackendError(data.message || 'Failed to load user details');
        setModalState((prev) => ({ ...prev, loading: false }));
      }
    } catch (err) {
      setBackendError('An error occurred while loading user details');
      setModalState((prev) => ({ ...prev, loading: false }));
      console.error(err);
    }
  };

  // Handle modal open/close
  const openModal = (type, user = null) => {
    setModalState({ type, user, loading: false });
    setFormErrors({});
    setBackendError(null);
    if (type === 'edit' && user?.id) {
      fetchUserDetails(user.id);
    } else if (type === 'delete' && user?.id) {
      setFormData({ user_id: user.id, full_name: '', email: '' });
    } else if (type === 'view' && user?.id) {
      fetchUserDetails(user.id);
    }
  };

  const closeModal = () => {
    setModalState({ type: null, user: null, loading: false });
    setFormErrors({});
    setBackendError(null);
    setFormData({ user_id: '', full_name: '', email: '' });
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormErrors({ ...formErrors, [e.target.name]: '' });
  };

  // Validate form
  const validateForm = (data, isEdit = false) => {
    const errors = {};
    if (!data.user_id) errors.user_id = 'User ID is required';
    if (isEdit) {
      if (!data.full_name) errors.full_name = 'Full name is required';
      if (!data.email) errors.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Invalid email format';
    }
    return errors;
  };

  // Handle edit submission
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm(formData, true);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      const response = await fetch('/api/admin/users/update.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'User updated successfully' });
        closeModal();
        fetchUsers();
      } else {
        setBackendError(data.message || 'Failed to update user');
      }
    } catch (err) {
      setBackendError('An error occurred while updating user');
      console.error(err);
    }
  };

  // Handle delete submission
  const handleDeleteSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      const response = await fetch('/api/admin/users/delete.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ user_id: formData.user_id }),
      });
      const data = await response.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'User deleted successfully' });
        closeModal();
        fetchUsers();
      } else {
        setBackendError(data.message || 'Failed to delete user');
      }
    } catch (err) {
      setBackendError('An error occurred while deleting user');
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
          <h1 className="text-2xl font-bold text-[#212121]">Manage Users</h1>
          <p className="text-sm text-[#616161]">
            <NavLink to="/" className="text-[#FFC107] hover:underline">Home</NavLink> &gt;{' '}
            <NavLink to="/admin/dashboard" className="text-[#FFC107] hover:underline">Admin Dashboard</NavLink> &gt; Users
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
                <option value="active">Active</option>
                <option value="deleted">Deleted</option>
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
              <label htmlFor="search" className="block text-sm font-medium text-[#212121]">Search</label>
              <input
                type="text"
                id="search"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search by name or email"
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

        {/* Users List */}
        <div className="lg:col-span-3 bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#212121] flex items-center gap-2">
              <Users size={20} className="text-[#FFC107]" /> Users ({total})
            </h2>
            <div className="flex gap-2 text-sm">
              <button
                onClick={() => handleSort('id')}
                className="flex items-center gap-1 text-[#616161] hover:text-[#FFC107]"
              >
                Sort by ID {sort.field === 'id' && (sort.order === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </button>
              <button
                onClick={() => handleSort('created_at')}
                className="flex items-center gap-1 text-[#616161] hover:text-[#FFC107]"
              >
                Sort by Date {sort.field === 'created_at' && (sort.order === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </button>
            </div>
          </div>
          {users.length === 0 ? (
            <p className="text-sm text-[#616161]">No users found.</p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {users.map((user) => (
                  <motion.div
                    key={user.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="flex justify-between items-start">
                      <div className="text-sm">
                        <p className="font-semibold text-[#212121]">User #{user.id}</p>
                        <p className="text-[#616161]">Name: {user.full_name}</p>
                        <p className="text-[#616161]">Email: {user.email}</p>
                        <p className="text-[#616161]">
                          Created: {new Date(user.created_at).toLocaleDateString()}
                        </p>
                        <p className="text-[#616161]">
                          Status:{' '}
                          <span className={user.deleted_at ? 'text-red-600' : 'text-green-600'}>
                            {user.deleted_at ? 'Deleted' : 'Active'}
                          </span>
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => openModal('view', { id: user.id })}
                          className="p-1 text-[#FFC107] hover:text-[#FFB300]"
                          title="View User"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => openModal('edit', { id: user.id })}
                          className="p-1 text-[#FFC107] hover:text-[#FFB300]"
                          title="Edit User"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => openModal('delete', { id: user.id })}
                          className="p-1 text-red-500 hover:text-red-600"
                          title="Delete User"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-3">
                <p className="text-sm text-[#616161]">
                  Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} users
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
                {/* Sticky Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10 flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-[#212121]">
                    {modalState.type === 'view' ? `User #${modalState.user?.id || 'Details'}` : 
                     modalState.type === 'edit' ? 'Edit User' : 'Delete User'}
                  </h3>
                  <button
                    onClick={closeModal}
                    className="p-1 text-[#616161] hover:text-[#212121]"
                    aria-label={`Close ${modalState.type} user modal`}
                  >
                    <X size={16} />
                  </button>
                </div>
                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto px-6 py-4">
                  {modalState.loading ? (
                    <div className="flex justify-center items-center h-32">
                      <p className="text-sm text-[#616161]">Loading user details...</p>
                    </div>
                  ) : backendError ? (
                    <div
                      ref={errorRef}
                      className="mb-3 p-3 bg-red-100 text-red-800 rounded-lg text-sm"
                    >
                      {backendError}
                    </div>
                  ) : modalState.user ? (
                    <div className="space-y-3 text-sm">
                      {modalState.type === 'view' && (
                        <>
                          <p><strong className="text-[#212121]">User ID:</strong> {modalState.user.id}</p>
                          <p><strong className="text-[#212121]">Full Name:</strong> {modalState.user.full_name}</p>
                          <p><strong className="text-[#212121]">Email:</strong> {modalState.user.email}</p>
                          <p><strong className="text-[#212121]">Created At:</strong> {new Date(modalState.user.created_at).toLocaleString()}</p>
                          <p><strong className="text-[#212121]">Status:</strong>{' '}
                            <span className={modalState.user.deleted_at ? 'text-red-600' : 'text-green-600'}>
                              {modalState.user.deleted_at ? 'Deleted' : 'Active'}
                            </span>
                          </p>
                          {modalState.user.deleted_at && (
                            <p><strong className="text-[#212121]">Deleted At:</strong> {new Date(modalState.user.deleted_at).toLocaleString()}</p>
                          )}
                        </>
                      )}
                      {modalState.type === 'edit' && (
                        <>
                          <div>
                            <label htmlFor="full_name" className="block text-sm font-medium text-[#212121]">Full Name</label>
                            <input
                              type="text"
                              id="full_name"
                              name="full_name"
                              value={formData.full_name}
                              onChange={handleInputChange}
                              className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                              required
                            />
                            {formErrors.full_name && (
                              <p className="mt-1 text-xs text-red-600">{formErrors.full_name}</p>
                            )}
                          </div>
                          <div>
                            <label htmlFor="email" className="block text-sm font-medium text-[#212121]">Email</label>
                            <input
                              type="email"
                              id="email"
                              name="email"
                              value={formData.email}
                              onChange={handleInputChange}
                              className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                              required
                            />
                            {formErrors.email && (
                              <p className="mt-1 text-xs text-red-600">{formErrors.email}</p>
                            )}
                          </div>
                        </>
                      )}
                      {modalState.type === 'delete' && (
                        <p className="text-sm text-[#616161]">
                          Are you sure you want to delete the user <strong>{modalState.user.full_name}</strong> ({modalState.user.email})? This action will mark the user as deleted and remove related orders, downloads, and other data.
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-[#616161] text-center">No user details available.</p>
                  )}
                </div>
                {/* Sticky Footer */}
                <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
                  {modalState.type === 'edit' && (
                    <>
                      <button
                        onClick={handleEditSubmit}
                        className="px-4 py-2 bg-[#FFC107] text-[#212121] rounded-lg text-sm hover:bg-[#FFB300] transition-colors disabled:bg-[#FFB300]/50 disabled:cursor-not-allowed"
                        disabled={modalState.loading}
                      >
                        Save Changes
                      </button>
                      <button
                        onClick={closeModal}
                        className="px-4 py-2 bg-[#212121] text-[#FFC107] rounded-lg text-sm hover:bg-[#424242] transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  {modalState.type === 'delete' && (
                    <>
                      <button
                        onClick={handleDeleteSubmit}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors disabled:bg-red-500/50 disabled:cursor-not-allowed"
                        disabled={modalState.loading}
                      >
                        Delete
                      </button>
                      <button
                        onClick={closeModal}
                        className="px-4 py-2 bg-[#212121] text-[#FFC107] rounded-lg text-sm hover:bg-[#424242] transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  {modalState.type === 'view' && (
                    <button
                      onClick={closeModal}
                      className="px-4 py-2 bg-[#212121] text-[#FFC107] rounded-lg text-sm hover:bg-[#424242] transition-colors"
                    >
                      Close
                    </button>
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