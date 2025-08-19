import { useState, useEffect, useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingCart, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import UserContext from '../../contexts/UserContext.js';

export default function UserWishlist() {
  const { wishlistItemsCount, setWishlistItemsCount, cartItemsCount, setCartItemsCount } = useContext(UserContext);
  const [wishlistBooks, setWishlistBooks] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notification, setNotification] = useState(null);
  const [cartStatus, setCartStatus] = useState({});
  const [formats, setFormats] = useState({});
  const navigate = useNavigate();

  // Fetch wishlist and check auth status on mount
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
          setNotification({ type: 'error', message: 'Please log in to view your wishlist' });
          navigate('/user-login');
        } else {
          fetchWishlist();
        }
      } catch (err) {
        setNotification({ type: 'error', message: 'An error occurred while checking authentication' });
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

  // Fetch wishlist and cart status
  const fetchWishlist = async () => {
    try {
      const response = await fetch('/api/wishlist/list.php', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch wishlist');
      const data = await response.json();
      if (data.success) {
        setWishlistBooks(data.books || []);
        setWishlistItemsCount(data.books?.length || 0);
        setCartStatus(data.books.reduce((acc, book) => ({ ...acc, [book.id]: false }), {}));
        setFormats(data.books.reduce((acc, book) => ({
          ...acc,
          [book.id]: (book.type === 'both' && book.stock > 0) ? 'physical' : 
                     (book.type === 'both' && book.stock === 0) ? 'softcopy' :
                     book.type === 'physical' && book.stock > 0 ? 'physical' :
                     book.type === 'softcopy' ? 'softcopy' : 'none'
        }), {}));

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
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to load wishlist' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while loading wishlist' });
      console.error(err);
    }
  };

  // Handle remove from wishlist
  const handleRemoveFromWishlist = async (bookId) => {
    try {
      const response = await fetch('/api/wishlist/remove.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ book_id: bookId }),
      });
      const data = await response.json();
      if (data.success) {
        setWishlistBooks((prev) => prev.filter((book) => book.id !== bookId));
        setWishlistItemsCount((prev) => prev - 1);
        setNotification({ type: 'success', message: 'Book removed from wishlist' });
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to remove from wishlist' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while removing from wishlist' });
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
    initial: { opacity: 0, y: -50 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -50 },
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            className={`fixed top-6 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full mx-4 p-4 rounded-lg shadow-lg flex items-center justify-between
              ${notification.type === 'success' ? 'bg-green-100 text-green-800' : 
                notification.type === 'error' ? 'bg-red-100 text-red-800' : 
                'bg-blue-100 text-blue-800'}`}
            variants={notificationVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
          >
            <span className="text-sm font-medium">{notification.message}</span>
            <button
              onClick={() => setNotification(null)}
              className="p-1 rounded-full hover:bg-white/20"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight">My Wishlist</h1>
        <nav className="flex gap-2 text-sm text-gray-500 mt-3">
          <NavLink to="/" className="text-[#ffcc00] hover:underline font-medium">Home</NavLink>
          <span className="text-gray-400">&gt;</span>
          <span className="text-[#1a1a1a] font-medium">My Wishlist</span>
        </nav>
      </div>

      {/* Empty Wishlist Message */}
      {isAuthenticated && wishlistBooks.length === 0 && !notification && (
        <div className="max-w-7xl mx-auto text-center bg-white rounded-2xl shadow-lg p-8">
          <p className="text-lg text-gray-600">
            Your wishlist is empty.{' '}
            <NavLink to="/books" className="text-[#ffcc00] hover:underline font-medium">
              Browse books
            </NavLink>{' '}
            to add some!
          </p>
        </div>
      )}

      {/* Wishlist Books */}
      {wishlistBooks.length > 0 && (
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistBooks.map((book) => (
              <motion.div
                key={book.id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <div className="relative h-48 bg-gray-100">
                  <img
                    src={`/api/images/book-cover/${book.id}.png`}
                    alt={book.title}
                    className="w-full h-full object-contain p-4"
                    onError={(e) => { e.target.src = '/placeholder-book-cover.png'; }}
                  />
                </div>
                <div className="p-6">
                  <p className="text-sm text-gray-500 capitalize mb-2">{book.genre}</p>
                  <h3 className="text-xl font-semibold text-[#1a1a1a] truncate mb-3">{book.title}</h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">Physical:</span>{' '}
                      {book.physical_price ? `${Number(book.physical_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}` : 'Not Available'}
                    </div>
                    {(book.type === 'physical' || book.type === 'both') && (
                      <div>
                        <span className="font-medium">Availability:</span>{' '}
                        {book.stock > 0 ? `${book.stock} in stock` : 'Out of stock'}
                      </div>
                    )}
                    <div>
                      <span className="font-medium">Softcopy:</span>{' '}
                      {book.softcopy_price ? `${Number(book.softcopy_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}` : 'Not Available'}
                    </div>
                  </div>
                  <select
                    value={formats[book.id]}
                    onChange={(e) => handleFormatChange(book.id, e.target.value)}
                    className={`w-full py-2 px-3 border border-gray-200 rounded-lg text-sm text-gray-600 focus:ring-2 focus:ring-[#ffcc00] focus:border-[#ffcc00] outline-none mt-4
                      ${(!book.physical_price && !book.softcopy_price) ? 'text-red-600' : ''}`}
                    disabled={(!book.physical_price && !book.softcopy_price) || (book.type !== 'both' && book.type !== 'physical' && book.type !== 'softcopy')}
                    aria-label={`Select format for ${book.title}`}
                  >
                    {(book.type === 'physical' || book.type === 'both') && book.stock > 0 && (
                      <option value="physical">Physical</option>
                    )}
                    {(book.type === 'softcopy' || book.type === 'both') && (
                      <option value="softcopy">Softcopy</option>
                    )}
                    {(((book.physical_price && book.stock <= 0) || !book.physical_price) && !book.softcopy_price) && (
                      <option value="none">Out of Stock</option>
                    )}
                  </select>
                  <div className="flex gap-3 mt-4 justify-between items-center">
                    <button
                      onClick={() => handleRemoveFromWishlist(book.id)}
                      className="p-2 rounded-full text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                      aria-label={`Remove ${book.title} from wishlist`}
                    >
                      <Trash2 size={20} />
                    </button>
                    {(book.physical_price || book.softcopy_price) && ((formats[book.id] === 'physical' && formats[book.id] !== 'none') || book.stock > 0 || cartStatus[book.id]) && (
                      <button
                        onClick={() => handleAddToCart(book.id)}
                        disabled={cartStatus[book.id]}
                        className={`p-2 rounded-full transition-colors
                          ${cartStatus[book.id]
                            ? 'text-gray-400 bg-gray-100 cursor-not-allowed'
                            : 'text-yellow-600 hover:bg-yellow-50 hover:text-yellow-700'}`}
                        aria-label={`Add ${book.title} to cart`}
                      >
                        <ShoppingCart size={20} />
                      </button>
                    )}
                    <NavLink
                      to={`/book?id=${book.id}`}
                      className="flex items-center gap-1 px-4 py-2 text-sm text-[#1a1a1a] border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                      aria-label={`View details for ${book.title}`}
                    >
                      View <ArrowRight size={16} />
                    </NavLink>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}