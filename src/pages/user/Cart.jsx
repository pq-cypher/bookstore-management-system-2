import { useState, useEffect, useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Heart, Trash2, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import UserContext from '../../contexts/UserContext.js';

export default function UserCart() {
  const { wishlistItemsCount, setWishlistItemsCount, cartItemsCount, setCartItemsCount } = useContext(UserContext);
  const [cartItems, setCartItems] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notification, setNotification] = useState(null);
  const [wishlistStatus, setWishlistStatus] = useState({});
  const [formats, setFormats] = useState({});
  const [quantities, setQuantities] = useState({});
  const navigate = useNavigate();

  // Fetch cart and check auth status on mount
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
          setNotification({ type: 'error', message: 'Please log in to view your cart' });
          navigate('/user-login');
        } else {
          fetchCart();
        }
      } catch (err) {
        setNotification({ type: 'error', message: 'An error occurred while checking authentication' });
        console.error('Auth error:', err);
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

  // Fetch cart and wishlist status
  const fetchCart = async () => {
    try {
      const response = await fetch('/api/cart/list.php', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch cart');
      const data = await response.json();
      if (data.success) {
        setCartItems(data.items || []);
        setCartItemsCount(data.items?.length || 0);
        setFormats(data.items.reduce((acc, item) => ({
          ...acc,
          [item.book_id]: item.format || 'softcopy',
        }), {}));
        setQuantities(data.items.reduce((acc, item) => ({
          ...acc,
          [item.book_id]: item.quantity || 1,
        }), {}));
        setWishlistStatus(data.items.reduce((acc, item) => ({ ...acc, [item.book_id]: false }), {}));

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
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to load cart' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while loading cart' });
      console.error('Fetch cart error:', err);
    }
  };

  // Handle remove from cart
  const handleRemoveFromCart = async (bookId) => {
    try {
      const response = await fetch('/api/cart/remove.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ book_id: bookId }),
      });
      const data = await response.json();
      if (data.success) {
        setCartItems((prev) => prev.filter((item) => item.book_id !== bookId));
        setCartItemsCount((prev) => prev - 1);
        setFormats((prev) => {
          const newFormats = { ...prev };
          delete newFormats[bookId];
          return newFormats;
        });
        setQuantities((prev) => {
          const newQuantities = { ...prev };
          delete newQuantities[bookId];
          return newQuantities;
        });
        setNotification({ type: 'success', message: 'Book removed from cart' });
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to remove from cart' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while removing from cart' });
      console.error('Remove from cart error:', err);
    }
  };

  // Handle add to wishlist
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
      console.error('Add to wishlist error:', err);
    }
  };

  // Handle cart update (quantity or format)
  const handleUpdateCart = async (bookId, quantity, format) => {
    if (!format || !['physical', 'softcopy'].includes(format)) {
      setNotification({ type: 'error', message: 'Invalid format selected' });
      return;
    }
    if (!quantity || quantity < 1) {
      setNotification({ type: 'error', message: 'Quantity must be at least 1' });
      return;
    }
    try {
      const response = await fetch('/api/cart/update.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ book_id: bookId, quantity, format }),
      });
      const data = await response.json();
      if (data.success) {
        setCartItems((prev) =>
          prev.map((item) =>
            item.book_id === bookId ? { ...item, quantity, format } : item
          )
        );
        setQuantities((prev) => ({ ...prev, [bookId]: quantity }));
        setFormats((prev) => ({ ...prev, [bookId]: format }));
        setNotification({ type: 'success', message: 'Cart updated successfully' });
      } else {
        setNotification({ type: 'error', message: data.message || 'Failed to update cart' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'An error occurred while updating cart' });
      console.error('Update cart error:', err, { bookId, quantity, format });
    }
  };

  // Handle format change
  const handleFormatChange = (bookId, format) => {
    const item = cartItems.find((item) => item.book_id === bookId);
    if (!item) return;
    const validFormats = getValidFormats(item);
    if (!validFormats.includes(format)) {
      setNotification({ type: 'error', message: 'Invalid format for this book' });
      return;
    }
    handleUpdateCart(bookId, quantities[bookId] || 1, format);
  };

  // Handle quantity change
  const handleQuantityChange = (bookId, quantity) => {
    const item = cartItems.find((item) => item.book_id === bookId);
    if (!item) return;
    const format = formats[bookId] || item.format;
    const maxQuantity = format === 'physical' ? item.stock : 999;
    let newQuantity = Math.ceil(Number(quantity));
    if (newQuantity > maxQuantity || newQuantity <= 0) {
      newQuantity = maxQuantity;
    }
    if (newQuantity === 0) {
      handleRemoveFromCart(bookId);
      return;
    }
    handleUpdateCart(bookId, newQuantity, format);
  };

  // Get valid formats for a book
  const getValidFormats = (item) => {
    const formats = [];
    if ((item.type === 'physical' || item.type === 'both') && item.stock > 0 && item.physical_price) {
      formats.push('physical');
    }
    if ((item.type === 'softcopy' || item.type === 'both') && item.softcopy_price) {
      formats.push('softcopy');
    }
    return formats;
  };

  // Calculate total price
  const calculateTotalPrice = () => {
    return cartItems.reduce((total, item) => {
      const price = item.format === 'physical' ? item.physical_price : item.softcopy_price;
      return total + (price || 0) * item.quantity;
    }, 0);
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
        <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight">My Cart</h1>
        <nav className="flex gap-2 text-sm text-gray-500 mt-3">
          <NavLink to="/" className="text-[#ffcc00] hover:underline font-medium">Home</NavLink>
          <span className="text-gray-400">&gt;</span>
          <span className="text-[#1a1a1a] font-medium">My Cart</span>
        </nav>
      </div>

      {/* Empty Cart Message */}
      {isAuthenticated && cartItems.length === 0 && !notification && (
        <div className="max-w-7xl mx-auto text-center bg-white rounded-2xl shadow-lg p-8">
          <p className="text-lg text-gray-600">
            Your cart is empty.{' '}
            <NavLink to="/books" className="text-[#ffcc00] hover:underline font-medium">
              Browse books
            </NavLink>{' '}
            to add some!
          </p>
        </div>
      )}

      {/* Cart Items */}
      {cartItems.length > 0 && (
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cartItems.map((item) => {
              const validFormats = getValidFormats(item);
              const currentFormat = formats[item.book_id] || item.format;
              const maxQuantity = currentFormat === 'physical' ? item.stock : 999;

              return (
                <motion.div
                  key={`${item.book_id}-${item.format}`}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <div className="relative h-48 bg-gray-100">
                    <img
                      src={`/api/images/book-cover/${item.book_id}.png`}
                      alt={item.title}
                      className="w-full h-full object-contain p-4"
                      onError={(e) => { e.target.src = '/placeholder-book-cover.png'; }}
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-sm text-gray-500 capitalize mb-2">{item.genre}</p>
                    <h3 className="text-xl font-semibold text-[#1a1a1a] truncate mb-3">{item.title}</h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Physical:</span>{' '}
                        {item.physical_price ? `${Number(item.physical_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}` : 'Not Available'}
                      </div>
                      {(item.type === 'physical' || item.type === 'both') && (
                        <div>
                          <span className="font-medium">Availability:</span>{' '}
                          {item.stock > 0 ? `${item.stock} in stock` : 'Out of stock'}
                        </div>
                      )}
                      <div>
                        <span className="font-medium">Softcopy:</span>{' '}
                        {item.softcopy_price ? `${Number(item.softcopy_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}` : 'Not Available'}
                      </div>
                    </div>
                    <div className="flex gap-3 mt-4">
                      <select
                        value={currentFormat}
                        onChange={(e) => handleFormatChange(item.book_id, e.target.value)}
                        className={`w-full py-2 px-3 border border-gray-200 rounded-lg text-sm text-gray-600 focus:ring-2 focus:ring-[#ffcc00] focus:border-[#ffcc00] outline-none
                          ${validFormats.length === 0 ? 'text-red-600' : ''}`}
                        disabled={validFormats.length <= 1}
                        aria-label={`Select format for ${item.title}`}
                      >
                        {validFormats.length === 0 && (
                          <option value="none" disabled>Out of Stock</option>
                        )}
                        {validFormats.includes('physical') && (
                          <option value="physical">Physical</option>
                        )}
                        {validFormats.includes('softcopy') && (
                          <option value="softcopy">Softcopy</option>
                        )}
                      </select>
                      <input
                        type="number"
                        value={quantities[item.book_id] || 1}
                        onChange={(e) => handleQuantityChange(item.book_id, e.target.value)}
                        min="1"
                        max={maxQuantity}
                        className="w-20 py-2 px-3 border border-gray-200 rounded-lg text-sm text-gray-600 focus:ring-2 focus:ring-[#ffcc00] focus:border-[#ffcc00] outline-none"
                        disabled={validFormats.length === 0}
                        aria-label={`Set quantity for ${item.title}`}
                      />
                    </div>
                    <div className="flex gap-3 mt-4 justify-between items-center">
                      <button
                        onClick={() => handleRemoveFromCart(item.book_id)}
                        className="p-2 rounded-full text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                        aria-label={`Remove ${item.title} from cart`}
                      >
                        <Trash2 size={20} />
                      </button>
                      {(item.physical_price || item.softcopy_price) && (
                        <button
                          onClick={() => handleAddToWishlist(item.book_id)}
                          disabled={wishlistStatus[item.book_id]}
                          className={`p-2 rounded-full transition-colors
                            ${wishlistStatus[item.book_id]
                              ? 'text-gray-400 bg-gray-100 cursor-not-allowed'
                              : 'text-red-500 hover:bg-red-50 hover:text-red-600'}`}
                          aria-label={`Add ${item.title} to wishlist`}
                        >
                          <Heart size={20} fill={wishlistStatus[item.book_id] ? 'currentColor' : 'none'} />
                        </button>
                      )}
                      <NavLink
                        to={`/book?id=${item.book_id}`}
                        className="flex items-center gap-1 px-4 py-2 text-sm text-[#1a1a1a] border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                        aria-label={`View details for ${item.title}`}
                      >
                        View <ArrowRight size={16} />
                      </NavLink>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Total and Checkout */}
          <div className="mt-10 flex justify-end">
            <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-sm">
              <h3 className="text-xl font-semibold text-[#1a1a1a] mb-4">
                Total: {Number(calculateTotalPrice()).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}
              </h3>
              <NavLink
                to="/user/checkout"
                className="flex items-center justify-center gap-2 bg-[#ffcc00] text-[#1a1a1a] py-3 px-4 rounded-lg font-semibold text-sm hover:bg-[#e6b800] transition-colors"
                aria-label="Proceed to checkout"
              >
                Proceed to Checkout <ArrowRight size={16} />
              </NavLink>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}