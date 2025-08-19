import { useState, useEffect, useContext } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, ArrowRight, Search, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import UserContext from '../contexts/UserContext.js';

export default function Books() {
  const { wishlistItemsCount, setWishlistItemsCount, cartItemsCount, setCartItemsCount } = useContext(UserContext);
  const [books, setBooks] = useState([]);
  const [totalBooks, setTotalBooks] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('created_at DESC');
  const [search, setSearch] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notification, setNotification] = useState(null);
  const [wishlistStatus, setWishlistStatus] = useState({});
  const [cartStatus, setCartStatus] = useState({});
  const [formats, setFormats] = useState({});
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
  }, []);

  // Parse URL query parameters and fetch books on mount
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const categoryParam = query.get('category') || '';
    const pageParam = parseInt(query.get('page')) || 1;
    const sortParam = query.get('sort') || 'created_at DESC';
    const searchParam = query.get('search') || '';

    setCategory(categoryParam);
    setPage(pageParam);
    setSort(sortParam);
    setSearch(searchParam);

    fetchBooks(categoryParam, pageParam, sortParam, searchParam);
  }, [location.search, setWishlistItemsCount, setCartItemsCount, isAuthenticated]);

  // Clear notification after 5 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Fetch books based on filters
  const fetchBooks = async (category, page, sort, search) => {
    try {
      let query = `/api/books/list.php?page=${page}&limit=${limit}`;
      if (category) query += `&genre=${encodeURIComponent(category)}`;
      if (search) query += `&search=${encodeURIComponent(search)}`;
      if (sort) query += `&sort=${encodeURIComponent(sort)}`;

      const response = await fetch(query, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('Failed to fetch books');
      const data = await response.json();
      if (data.success) {
        setBooks(data.books);
        setTotalBooks(data.total);
        setWishlistStatus(data.books.reduce((acc, book) => ({ ...acc, [book.id]: false }), {}));
        setCartStatus(data.books.reduce((acc, book) => ({ ...acc, [book.id]: false }), {}));
        setFormats(data.books.reduce((acc, book) => ({ ...acc, [book.id]: book.type === 'both' ? 'physical' : book.type }), {}));

        // Fetch initial wishlist and cart counts
        if (isAuthenticated) {
          const wishlistResponse = await fetch('/api/wishlist/list.php', {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
          });
          const wishlistData = await wishlistResponse.json();
          if (wishlistData.success) {
            setWishlistItemsCount(wishlistData.books?.length || 0);
            setWishlistStatus((prev) => ({
              ...prev,
              ...wishlistData.books.reduce((acc, book) => ({ ...acc, [book.id]: true }), {}),
            }));
          }
          console.log(wishlistData.books);

          const cartResponse = await fetch('/api/cart/list.php', {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
          });
          const cartData = await cartResponse.json();
          if (cartData.success) {
            setCartItemsCount(cartData.items?.length || 0);
            setCartStatus((prev) => ({
              ...prev,
              ...cartData.items.reduce((acc, item) => ({ ...acc, [item.book_id]: true }), {}),
            }));
          }
        }
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to load books' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while loading books' });
      console.error(err);
    }
  };

  // Check authentication status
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
    } catch (err) {
      console.error(err);
    }
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  // Handle search submission
  const handleSearchSubmit = () => {
    const query = new URLSearchParams({ page: '1', category, sort, search });
    navigate(`/books?${query.toString()}`);
  };

  // Handle filter change
  const handleFilterChange = (e) => {
    const newCategory = e.target.value;
    setCategory(newCategory);
    const query = new URLSearchParams({ page: '1', category: newCategory, sort, search });
    navigate(`/books?${query.toString()}`);
  };

  // Handle sort change
  const handleSortChange = (e) => {
    const newSort = e.target.value;
    setSort(newSort);
    const query = new URLSearchParams({ page: '1', category, sort: newSort, search });
    navigate(`/books?${query.toString()}`);
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= Math.ceil(totalBooks / limit)) {
      setPage(newPage);
      const query = new URLSearchParams({ page: newPage, category, sort, search });
      navigate(`/books?${query.toString()}`);
    }
  };

  // Handle wishlist add
  const handleAddToWishlist = async (bookId) => {
    if (!isAuthenticated) {
      setNotification({ type: 'error', message: 'Please log in to add to wishlist' });
      navigate('/user-login');
      return;
    }
    if (wishlistStatus[bookId]) {
      setNotification({ type: 'info', message: 'Book already in wishlist' });
      return;
    }
    try {
      const response = await fetch('/api/wishlist/add.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ book_id: bookId }),
      });
      const data = await response.json();
      if (data.success) {
        setWishlistStatus((prev) => ({ ...prev, [bookId]: true }));
        setWishlistItemsCount((prev) => prev + 1);
        setNotification({ type: 'success', message: 'Book added to wishlist' });
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to add to wishlist' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while adding to wishlist' });
      console.error(err);
    }
  };

  // Handle cart add
  const handleAddToCart = async (bookId) => {
    if (!isAuthenticated) {
      setNotification({ type: 'error', message: 'Please log in to add to cart' });
      navigate('/user-login');
      return;
    }
    if (cartStatus[bookId]) {
      setNotification({ type: 'info', message: 'Book already in cart' });
      return;
    }
    try {
      const response = await fetch('/api/cart/add.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ book_id: bookId, quantity: 1, format: formats[bookId] }),
      });
      const data = await response.json();
      if (data.success) {
        setCartStatus((prev) => ({ ...prev, [bookId]: true }));
        setCartItemsCount((prev) => prev + 1);
        setNotification({ type: 'success', message: 'Book added to cart' });
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to add to cart' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while adding to cart' });
      console.error(err);
    }
  };

  // Handle format change
  const handleFormatChange = (bookId, format) => {
    setFormats((prev) => ({ ...prev, [bookId]: format }));
  };

  // Animation variants for notification
  const notificationVariants = {
    initial: { opacity: 0, x: '100%' },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: '100%' },
  };

  return (
    <div className="w-full py-12 px-4 sm:px-6 lg:px-8 bg-gray-100 min-h-screen">
      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            className={`fixed top-4 right-4 z-50 max-w-sm w-full p-4 rounded-xl shadow-lg flex items-center justify-between
              ${notification.type === 'success' ? 'bg-yellow-400 text-[#292929]' : 
                notification.type === 'error' ? 'bg-red-500 text-white' : 
                'bg-[#292929] text-yellow-400'}`}
            variants={notificationVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
          >
            <span className="text-sm font-medium">{notification.message}</span>
            <button
              onClick={() => setNotification(null)}
              className="ml-4 p-1 rounded-full hover:bg-white/20"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Section */}
      <div className="max-w-6xl mx-auto mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#292929] mb-3">Browse Our Collection</h1>
        <nav className="flex items-center gap-2 text-sm text-gray-600">
          <NavLink to="/" className="text-yellow-400 hover:underline">Home</NavLink>
          <span>&gt;</span>
          <span className="text-[#292929]">Books</span>
        </nav>
      </div>

      {/* Filters and Search */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-6 rounded-xl shadow-md">
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <select
              value={category}
              onChange={handleFilterChange}
              className="w-full sm:w-48 p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 outline-none"
            >
              <option value="">All Genres</option>
              <option value="romantic">Romantic Novels</option>
              <option value="crime">Crime Fiction</option>
              <option value="sci-fi">Science Fiction</option>
              <option value="Fiction">Fiction</option>
              <option value="Historical Fiction">Historical</option>
            </select>
            <select
              value={sort}
              onChange={handleSortChange}
              className="w-full sm:w-48 p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 outline-none"
            >
              <option value="created_at DESC">Latest</option>
              <option value="created_at ASC">Oldest</option>
              <option value="price ASC">Price: Low to High</option>
            </select>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search for books..."
              className="w-full sm:w-64 p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 outline-none"
            />
            <button
              onClick={handleSearchSubmit}
              className="p-3 bg-yellow-400 text-[#292929] rounded-lg hover:bg-yellow-500 transition-colors"
            >
              <Search size={20} />
            </button>
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-4">
          Showing {books.length > 0 ? (page - 1) * limit + 1 : 0} -{' '}
          {Math.min(page * limit, totalBooks)} of {totalBooks} Books
        </p>
      </div>

      {/* Book Grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {books.map((book) => (
          <motion.div
            key={book.id}
            className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="relative h-56">
              <img
                src={`/api/images/book-cover/${book.id}.png`}
                alt={book.title}
                className="w-full h-full object-contain p-4"
              />
            </div>
            <div className="p-5">
              <p className="text-xs text-gray-500 uppercase mb-1">{book.genre}</p>
              <h3 className="text-lg font-semibold text-[#292929] truncate mb-2">{book.title}</h3>
              <div className="text-sm text-gray-600 mb-1">
                <span className="font-medium">Physical:</span>{' '}
                {book.physical_price ? `${Number(book.physical_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}` : 'N/A'}
              </div>
              {(book.type === 'physical' || book.type === 'both') && (
                <div className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Stock:</span>{' '}
                  {book.stock > 0 ? book.stock : 'Out of stock'}
                </div>
              )}
              <div className="text-sm text-gray-600 mb-3">
                <span className="font-medium">Softcopy:</span>{' '}
                {book.softcopy_price ? `${Number(book.softcopy_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}` : 'N/A'}
              </div>
              <select
                value={formats[book.id]}
                onChange={(e) => handleFormatChange(book.id, e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg text-sm text-gray-600 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 mb-4"
                disabled={book.type !== 'both' && book.type !== 'physical' && book.type !== 'softcopy'}
              >
                {(book.type === 'physical' || book.type === 'both') && (
                  <option value="physical">Physical</option>
                )}
                {(book.type === 'softcopy' || book.type === 'both') && (
                  <option value="softcopy">Softcopy</option>
                )}
                {(!book.physical_price && !book.softcopy_price) && (
                  <option value="none">Not Available</option>
                )}
              </select>
              <div className="flex gap-3 items-center">
                <button
                  onClick={() => handleAddToWishlist(book.id)}
                  disabled={wishlistStatus[book.id]}
                  className={`w-10 h-10 flex items-center justify-center rounded-full border-2 transition-colors duration-200
                    ${wishlistStatus[book.id] 
                      ? 'border-gray-300 bg-gray-200 text-gray-400 cursor-not-allowed' 
                      : 'border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-[#292929]'}`}
                >
                  <Heart size={18} fill={wishlistStatus[book.id] ? 'currentColor' : 'none'} />
                </button>
                {(book.physical_price || book.softcopy_price) && (formats[book.id] !== 'physical' || book.stock > 0 || cartStatus[book.id]) && (
                  <button
                    onClick={() => handleAddToCart(book.id)}
                    disabled={cartStatus[book.id]}
                    className={`w-10 h-10 flex items-center justify-center rounded-full border-2 transition-colors duration-200
                      ${cartStatus[book.id]
                        ? 'border-gray-300 bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-[#292929]'}`}
                  >
                    <ShoppingCart size={18} />
                  </button>
                )}
                <NavLink
                  to={`/book?id=${book.id}`}
                  className="flex-1 flex items-center justify-center gap-2 border-2 border-yellow-400 text-yellow-400 py-2 rounded-lg hover:bg-yellow-400 hover:text-[#292929] transition-colors duration-200 font-medium"
                >
                  View <ArrowRight size={16} />
                </NavLink>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Pagination */}
      {totalBooks > 0 && (
        <div className="max-w-6xl mx-auto flex justify-center items-center gap-4 mt-10">
          <button
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1}
            className="flex items-center gap-2 bg-yellow-400 text-[#292929] px-4 py-2 rounded-lg hover:bg-yellow-500 disabled:opacity-50 transition-colors duration-200"
          >
            <ChevronLeft size={20} /> Prev
          </button>
          <span className="text-[#292929] font-medium">Page {page} of {Math.ceil(totalBooks / limit)}</span>
          <button
            onClick={() => handlePageChange(page + 1)}
            disabled={page >= Math.ceil(totalBooks / limit)}
            className="flex items-center gap-2 bg-yellow-400 text-[#292929] px-4 py-2 rounded-lg hover:bg-yellow-500 disabled:opacity-50 transition-colors duration-200"
          >
            Next <ChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
}