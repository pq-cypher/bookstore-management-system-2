import { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Book, Search, Plus, Eye, Edit, Trash, X, ChevronUp, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminBooks() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notification, setNotification] = useState(null);
  const [books, setBooks] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [filters, setFilters] = useState({ search: '', genre: '', type: '' });
  const [sort, setSort] = useState({ field: 'title', order: 'asc' });
  const [modalState, setModalState] = useState({ type: null, book: null });
  const [formData, setFormData] = useState({
    sku: '', title: '', author: '', genre: '', isbn: '', physical_price: '', softcopy_price: '', stock: '', type: 'both', description: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [backendError, setBackendError] = useState(null);
  const modalRef = useRef(null);
  const errorRef = useRef(null);
  const navigate = useNavigate();

  // Fetch books and check authentication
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
          setNotification({ type: 'error', message: 'Please log in to access the admin books page' });
          navigate('/admin-login');
        } else {
          fetchBooks();
        }
      } catch (err) {
        setNotification({ type: 'error', message: 'An error occurred while checking authentication' });
        console.error(err);
      }
    };

    checkAuth();
  }, [navigate]);

  // Fetch books with filters and sorting
  const fetchBooks = async () => {
    try {
      const query = new URLSearchParams({
        page,
        limit,
        genre: filters.genre,
        type: filters.type,
        search: filters.search,
        sort: sort.field,
        order: sort.order,
      }).toString();
      const response = await fetch(`/api/books/list.php?${query}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch books');
      const data = await response.json();
      if (data.success) {
        setBooks(data.books || []);
        setTotal(data.total || 0);
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to load books' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while loading books' });
      console.error(err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) fetchBooks();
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
    fetchBooks();
  };

  // Handle sorting
  const handleSort = (field) => {
    setSort({
      field,
      order: sort.field === field && sort.order === 'asc' ? 'desc' : 'asc',
    });
  };

  // Handle modal open/close
  const openModal = (type, book = null) => {
    setModalState({ type, book });
    setFormErrors({});
    setBackendError(null);
    if (type === 'add') {
      setFormData({
        sku: '', title: '', author: '', genre: '', isbn: '', physical_price: '', softcopy_price: '', stock: '', type: 'both', description: ''
      });
    } else if (type === 'edit' && book) {
      setFormData({
        id: book.id,
        sku: book.sku,
        title: book.title,
        author: book.author || '',
        genre: book.genre || '',
        isbn: book.isbn || '',
        physical_price: book.physical_price || '',
        softcopy_price: book.softcopy_price || '',
        stock: book.stock || 0,
        type: book.type,
        description: book.description || '',
      });
    }
  };

  const closeModal = () => {
    setModalState({ type: null, book: null });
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
    if (!data.sku.trim()) errors.sku = 'SKU is required';
    if (!data.title.trim()) errors.title = 'Title is required';
    if (!data.type) errors.type = 'Book type is required';
    if (data.type === 'physical' && (!data.physical_price || data.physical_price <= 0)) {
      errors.physical_price = 'Physical price is required and must be greater than 0';
    }
    if (data.type === 'softcopy' && (!data.softcopy_price || data.softcopy_price <= 0)) {
      errors.softcopy_price = 'Softcopy price is required and must be greater than 0';
    }
    if (data.type === 'both' && (!data.physical_price || data.physical_price <= 0)) {
      errors.physical_price = 'Physical price is required and must be greater than 0';
    }
    if (data.type === 'both' && (!data.softcopy_price || data.softcopy_price <= 0)) {
      errors.softcopy_price = 'Softcopy price is required and must be greater than 0';
    }
    if (data.stock && data.stock < 0) errors.stock = 'Stock cannot be negative';
    return errors;
  };

  // Handle form submission (add/edit)
  const handleSubmit = async (e, type) => {
    e.preventDefault();
    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      const response = await fetch(type === 'add' ? '/api/books/create.php' : '/api/books/update.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        const book_id = type === 'add' ? data.book_id : formData.id;
        // Handle file uploads
        const coverInput = document.querySelector('#cover_file');
        const softcopyInput = document.querySelector('#softcopy_file');
        const formDataFiles = new FormData();
        formDataFiles.append('book_id', book_id);

        if (coverInput?.files[0]) {
          formDataFiles.append('file', coverInput.files[0]);
          const coverResponse = await fetch('/api/books/upload-cover.php', {
            method: 'POST',
            credentials: 'include',
            body: formDataFiles,
          });
          const coverData = await coverResponse.json();
          if (!coverData.success) {
            setBackendError(coverData.message || 'Failed to upload book cover');
            return;
          }
        }

        if ((formData.type === 'softcopy' || formData.type === 'both') && softcopyInput?.files[0]) {
          formDataFiles.set('file', softcopyInput.files[0]);
          const softcopyResponse = await fetch('/api/books/upload-softcopy.php', {
            method: 'POST',
            credentials: 'include',
            body: formDataFiles,
          });
          const softcopyData = await softcopyResponse.json();
          if (!softcopyData.success) {
            setBackendError(softcopyData.message || 'Failed to upload softcopy');
            return;
          }
        }

        setNotification({ type: 'success', message: type === 'add' ? 'Book added successfully' : 'Book updated successfully' });
        closeModal();
        fetchBooks();
      } else {
        setBackendError(data.message || 'Failed to process book');
      }
    } catch (err) {
      setBackendError('An error occurred while processing book');
      console.error(err);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    try {
      const response = await fetch('/api/books/delete.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id: modalState.book.id }),
      });
      const data = await response.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'Book deleted successfully' });
        closeModal();
        fetchBooks();
      } else {
        setBackendError(data.message || 'Failed to delete book');
      }
    } catch (err) {
      setBackendError('An error occurred while deleting book');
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
          <h1 className="text-2xl font-bold text-[#212121]">Manage Books</h1>
          <p className="text-sm text-[#616161]">
            <NavLink to="/" className="text-[#FFC107] hover:underline">Home</NavLink> &gt;{' '}
            <NavLink to="/admin/dashboard" className="text-[#FFC107] hover:underline">Admin Dashboard</NavLink> &gt; Books
          </p>
        </div>
        <button
          onClick={() => openModal('add')}
          className="px-4 py-2 bg-[#FFC107] text-[#212121] rounded-lg text-sm font-medium hover:bg-[#FFB300] transition-colors flex items-center gap-2"
        >
          <Plus size={16} />
          Add New Book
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
              <label htmlFor="search" className="block text-sm font-medium text-[#212121]">Search</label>
              <input
                type="text"
                id="search"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Title or author..."
                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
              />
            </div>
            <div>
              <label htmlFor="genre" className="block text-sm font-medium text-[#212121]">Genre</label>
              <select
                id="genre"
                name="genre"
                value={filters.genre}
                onChange={handleFilterChange}
                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
              >
                <option value="">All Genres</option>
                <option value="Fiction">Fiction</option>
                <option value="Non-Fiction">Non-Fiction</option>
                <option value="Science Fiction">Science Fiction</option>
                <option value="Fantasy">Fantasy</option>
                <option value="Biography">Biography</option>
              </select>
            </div>
            <div>
              <label htmlFor="type" className="block text-sm font-medium text-[#212121]">Type</label>
              <select
                id="type"
                name="type"
                value={filters.type}
                onChange={handleFilterChange}
                className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
              >
                <option value="">All Types</option>
                <option value="physical">Physical</option>
                <option value="softcopy">Softcopy</option>
                <option value="both">Both</option>
              </select>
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

        {/* Books List */}
        <div className="lg:col-span-3 bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#212121] flex items-center gap-2">
              <Book size={20} className="text-[#FFC107]" /> Books ({total})
            </h2>
            <div className="flex gap-2 text-sm">
              <button
                onClick={() => handleSort('title')}
                className="flex items-center gap-1 text-[#616161] hover:text-[#FFC107]"
              >
                Sort by Title {sort.field === 'title' && (sort.order === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </button>
              <button
                onClick={() => handleSort('sku')}
                className="flex items-center gap-1 text-[#616161] hover:text-[#FFC107]"
              >
                Sort by SKU {sort.field === 'sku' && (sort.order === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </button>
            </div>
          </div>
          {books.length === 0 ? (
            <p className="text-sm text-[#616161]">No books found.</p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {books.map((book) => (
                  <motion.div
                    key={book.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="flex items-start gap-4">
                      <img
                        src={`/api/images/book-cover/${book.id}.png`}
                        alt={book.title}
                        className="w-16 h-24 object-cover rounded-md"
                        onError={(e) => (e.target.src = '/placeholder.png')}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-[#212121]">{book.title}</p>
                        <p className="text-xs text-[#616161]">SKU: {book.sku}</p>
                        <p className="text-xs text-[#616161]">Author: {book.author || '-'}</p>
                        <p className="text-xs text-[#616161]">Genre: {book.genre || '-'}</p>
                        <p className="text-xs text-[#616161]">
                          Price: {book.physical_price ? Number(book.physical_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' }) : '-'} 
                          {book.softcopy_price && `/ ${Number(book.softcopy_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}`}
                        </p>
                        <p className="text-xs text-[#616161]">Stock: {book.stock}</p>
                        <p className="text-xs text-[#616161] capitalize">Type: {book.type}</p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => openModal('view', book)}
                          className="p-1 text-[#FFC107] hover:text-[#FFB300]"
                          title="View"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => openModal('edit', book)}
                          className="p-1 text-green-500 hover:text-green-600"
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => openModal('delete', book)}
                          className="p-1 text-red-500 hover:text-red-600"
                          title="Delete"
                        >
                          <Trash size={16} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-3">
                <p className="text-sm text-[#616161]">
                  Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} books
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
                className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden"
                ref={modalRef}
              >
                {/* Add/Edit Modal */}
                {(modalState.type === 'add' || modalState.type === 'edit') && (
                  <>
                    <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10 flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-[#212121]">
                        {modalState.type === 'add' ? 'Add New Book' : 'Edit Book'}
                      </h3>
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
                      <form onSubmit={(e) => handleSubmit(e, modalState.type)} className="space-y-4">
                        <div>
                          <label htmlFor="sku" className="block text-sm font-medium text-[#212121]">SKU</label>
                          <input
                            type="text"
                            id="sku"
                            name="sku"
                            value={formData.sku}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                            required
                          />
                          {formErrors.sku && (
                            <p className="mt-1 text-xs text-red-600">{formErrors.sku}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="title" className="block text-sm font-medium text-[#212121]">Title</label>
                          <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                            required
                          />
                          {formErrors.title && (
                            <p className="mt-1 text-xs text-red-600">{formErrors.title}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="author" className="block text-sm font-medium text-[#212121]">Author</label>
                          <input
                            type="text"
                            id="author"
                            name="author"
                            value={formData.author}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                          />
                        </div>
                        <div>
                          <label htmlFor="genre" className="block text-sm font-medium text-[#212121]">Genre</label>
                          <input
                            type="text"
                            id="genre"
                            name="genre"
                            value={formData.genre}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                          />
                        </div>
                        <div>
                          <label htmlFor="isbn" className="block text-sm font-medium text-[#212121]">ISBN</label>
                          <input
                            type="text"
                            id="isbn"
                            name="isbn"
                            value={formData.isbn}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                          />
                        </div>
                        <div>
                          <label htmlFor="physical_price" className="block text-sm font-medium text-[#212121]">Physical Price (NGN)</label>
                          <input
                            type="number"
                            id="physical_price"
                            name="physical_price"
                            value={formData.physical_price}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                            min="0"
                            step="0.01"
                          />
                          {formErrors.physical_price && (
                            <p className="mt-1 text-xs text-red-600">{formErrors.physical_price}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="softcopy_price" className="block text-sm font-medium text-[#212121]">Softcopy Price (NGN)</label>
                          <input
                            type="number"
                            id="softcopy_price"
                            name="softcopy_price"
                            value={formData.softcopy_price}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                            min="0"
                            step="0.01"
                          />
                          {formErrors.softcopy_price && (
                            <p className="mt-1 text-xs text-red-600">{formErrors.softcopy_price}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="stock" className="block text-sm font-medium text-[#212121]">Stock</label>
                          <input
                            type="number"
                            id="stock"
                            name="stock"
                            value={formData.stock}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                            min="0"
                          />
                          {formErrors.stock && (
                            <p className="mt-1 text-xs text-red-600">{formErrors.stock}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="type" className="block text-sm font-medium text-[#212121]">Type</label>
                          <select
                            id="type"
                            name="type"
                            value={formData.type}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                            required
                          >
                            <option value="physical">Physical</option>
                            <option value="softcopy">Softcopy</option>
                            <option value="both">Both</option>
                          </select>
                          {formErrors.type && (
                            <p className="mt-1 text-xs text-red-600">{formErrors.type}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="description" className="block text-sm font-medium text-[#212121]">Description</label>
                          <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                            rows="4"
                          />
                        </div>
                        <div>
                          <label htmlFor="cover_file" className="block text-sm font-medium text-[#212121]">Book Cover (PNG)</label>
                          <input
                            type="file"
                            id="cover_file"
                            accept="image/png"
                            className="mt-1 block w-full text-sm"
                          />
                        </div>
                        {(formData.type === 'softcopy' || formData.type === 'both') && (
                          <div>
                            <label htmlFor="softcopy_file" className="block text-sm font-medium text-[#212121]">Softcopy PDF</label>
                            <input
                              type="file"
                              id="softcopy_file"
                              accept="application/pdf"
                              className="mt-1 block w-full text-sm"
                            />
                          </div>
                        )}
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
                            {modalState.type === 'add' ? 'Add Book' : 'Update Book'}
                          </button>
                        </div>
                      </form>
                    </div>
                  </>
                )}
                {/* View Modal */}
                {modalState.type === 'view' && modalState.book && (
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
                      <div className="space-y-3 text-sm">
                        <img
                          src={`/api/images/book-cover/${modalState.book.id}.png`}
                          alt={modalState.book.title}
                          className="w-24 h-36 object-cover rounded-md mb-3"
                          onError={(e) => (e.target.src = '/placeholder.png')}
                        />
                        <p><strong className="text-[#212121]">SKU:</strong> {modalState.book.sku}</p>
                        <p><strong className="text-[#212121]">Title:</strong> {modalState.book.title}</p>
                        <p><strong className="text-[#212121]">Author:</strong> {modalState.book.author || '-'}</p>
                        <p><strong className="text-[#212121]">Genre:</strong> {modalState.book.genre || '-'}</p>
                        <p><strong className="text-[#212121]">ISBN:</strong> {modalState.book.isbn || '-'}</p>
                        <p><strong className="text-[#212121]">Physical Price:</strong>{' '}
                          {modalState.book.physical_price ? Number(modalState.book.physical_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' }) : '-'}
                        </p>
                        <p><strong className="text-[#212121]">Softcopy Price:</strong>{' '}
                          {modalState.book.softcopy_price ? Number(modalState.book.softcopy_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' }) : '-'}
                        </p>
                        <p><strong className="text-[#212121]">Stock:</strong> {modalState.book.stock}</p>
                        <p><strong className="text-[#212121]">Type:</strong> <span className="capitalize">{modalState.book.type}</span></p>
                        <p><strong className="text-[#212121]">Description:</strong> {modalState.book.description || '-'}</p>
                      </div>
                    </div>
                    <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-between gap-3">
                      <button
                        onClick={() => openModal('edit', modalState.book)}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 transition-colors flex items-center gap-2"
                      >
                        <Edit size={16} />
                        Edit
                      </button>
                      <button
                        onClick={() => openModal('delete', modalState.book)}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors flex items-center gap-2"
                      >
                        <Trash size={16} />
                        Delete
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
                {/* Delete Modal */}
                {modalState.type === 'delete' && modalState.book && (
                  <>
                    <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10 flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-[#212121]">Confirm Delete</h3>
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
                      <p className="text-sm text-[#616161]">
                        Are you sure you want to delete the book "<strong>{modalState.book.title}</strong>"? This action cannot be undone.
                      </p>
                    </div>
                    <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
                      <button
                        onClick={closeModal}
                        className="px-4 py-2 bg-[#212121] text-[#FFC107] rounded-lg text-sm hover:bg-[#424242] transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleDelete}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors"
                      >
                        Delete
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