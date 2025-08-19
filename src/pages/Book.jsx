import { useState, useEffect, useContext } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import UserContext from '../contexts/UserContext.js';

export default function Book() {
    const { wishlistItemsCount, setWishlistItemsCount, cartItemsCount, setCartItemsCount } = useContext(UserContext);
    const [book, setBook] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [notification, setNotification] = useState(null);
    const [wishlistStatus, setWishlistStatus] = useState(false);
    const [cartStatus, setCartStatus] = useState(false);
    const [format, setFormat] = useState('');
    const location = useLocation();
    const navigate = useNavigate();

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

    useEffect(() => {
        checkAuth();
    }, []);

    // Parse URL for book ID and fetch book, wishlist, and cart status on mount
    useEffect(() => {
        const query = new URLSearchParams(location.search);
        const bookId = query.get('id');

        if (!bookId) {
            setNotification({ type: 'error', message: 'Invalid book ID' });
            navigate('/books');
            return;
        }

        const fetchBook = async () => {
            try {
                const response = await fetch(`/api/books/get.php?id=${bookId}`, {
                    method: 'GET',
                    headers: { 'Content-Type': 'application/json' },
                });
                if (!response.ok) throw new Error('Failed to fetch book');
                const data = await response.json();
                if (data.success && data.book) {
                    setBook(data.book);
                    setFormat(
                        (data.book.type === 'both' && data.book.stock > 0) ? 'physical' :
                            (data.book.type === 'both' && data.book.stock === 0) ? 'softcopy' :
                                data.book.type === 'physical' && data.book.stock > 0 ? 'physical' :
                                    data.book.type === 'softcopy' ? 'softcopy' : 'none'
                    );
                } else {
                    setNotification({ type: 'error', message: data.message || 'Book not found' });
                    navigate('/books');
                }
            } catch (err) {
                setNotification({ type: 'error', message: 'An error occurred while loading the book' });
                navigate('/books');
                console.error(err);
            }
        };

        const fetchStatuses = async () => {
            if (!isAuthenticated) return;
            try {
                const wishlistResponse = await fetch('/api/wishlist/list.php', {
                    method: 'GET',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                });
                const wishlistData = await wishlistResponse.json();
                if (wishlistData.success) {
                    setWishlistItemsCount(wishlistData.books?.length || 0);
                    setWishlistStatus(wishlistData.books.some(book => Number(book.id) === Number(bookId)));
                }

                const cartResponse = await fetch('/api/cart/list.php', {
                    method: 'GET',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                });
                const cartData = await cartResponse.json();
                if (cartData.success) {
                    setCartItemsCount(cartData.items?.length || 0);
                    setCartStatus(cartData.items.some(item => Number(item.book_id) === Number(bookId)));
                }
            } catch (err) {
                console.error(err);
            }
        };

        fetchBook();
        fetchStatuses();
    }, [location.search, navigate, isAuthenticated, setWishlistItemsCount, setCartItemsCount]);

    // Clear notification after 5 seconds
    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => setNotification(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [notification]);

    // Handle wishlist add
    const handleAddToWishlist = async () => {
        if (!isAuthenticated) {
            setNotification({ type: 'error', message: 'Please log in to add to wishlist' });
            navigate('/user-login');
            return;
        }
        if (wishlistStatus) {
            setNotification({ type: 'info', message: 'Book already in wishlist' });
            return;
        }
        try {
            const response = await fetch('/api/wishlist/add.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ book_id: book.id }),
            });
            const data = await response.json();
            if (data.success) {
                setWishlistStatus(true);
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
    const handleAddToCart = async () => {
        if (!isAuthenticated) {
            setNotification({ type: 'error', message: 'Please log in to add to cart' });
            navigate('/user-login');
            return;
        }
        if (cartStatus) {
            setNotification({ type: 'info', message: 'Book already in cart' });
            return;
        }
        try {
            const response = await fetch('/api/cart/add.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ book_id: book.id, quantity: 1, format }),
            });
            const data = await response.json();
            if (data.success) {
                setCartStatus(true);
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

    // Animation variants for notification and content
    const notificationVariants = {
        initial: { opacity: 0, y: -50 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -50 },
    };

    const contentVariants = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0, transition: { duration: 0.5 } },
    };

    if (!book) {
        return null; // Render nothing while loading or redirecting
    }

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

            {/* Header */}
            <div className="max-w-6xl mx-auto mb-8">
                <h1 className="text-3xl sm:text-4xl font-bold text-[#292929] mb-3">Book Details</h1>
                <nav className="flex items-center gap-2 text-sm text-gray-600">
                    <NavLink to="/" className="text-yellow-400 hover:underline">Home</NavLink>
                    <span>&gt;</span>
                    <NavLink to="/books" className="text-yellow-400 hover:underline">Books</NavLink>
                    <span>&gt;</span>
                    <span className="text-[#292929]">{book.title}</span>
                </nav>
            </div>

            {/* Main Content */}
            <motion.div
                className="max-w-6xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden"
                variants={contentVariants}
                initial="initial"
                animate="animate"
            >
                <div className="flex flex-col lg:flex-row">
                    {/* Book Cover */}
                    <div className="lg:w-1/3 p-6 flex items-center justify-center bg-gray-50">
                        <img
                            src={`/api/images/book-cover/${book.id}.png`}
                            alt={book.title}
                            className="w-full max-w-xs h-auto object-contain"
                        />
                    </div>

                    {/* Book Details */}
                    <div className="lg:w-2/3 p-6">
                        <p className="text-sm text-gray-500 uppercase mb-2">{book.genre}</p>
                        <h2 className="text-2xl font-semibold text-[#292929] mb-3">{book.title}</h2>
                        <p className="text-gray-700 mb-6 leading-relaxed">{book.description}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                            <div>
                                <p className="text-sm text-gray-600">
                                    <span className="font-medium">Physical:</span>{' '}
                                    {book.physical_price ? `${Number(book.physical_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}` : 'N/A'}
                                </p>
                                {(book.type === 'physical' || book.type === 'both') && (
                                    <p className="text-sm text-gray-600">
                                        <span className="font-medium">Stock:</span>{' '}
                                        {book.stock > 0 ? book.stock : 'Out of stock'}
                                    </p>
                                )}
                                <p className="text-sm text-gray-600">
                                    <span className="font-medium">Softcopy:</span>{' '}
                                    {book.softcopy_price ? `${Number(book.softcopy_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}` : 'N/A'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600"><span className="font-medium">SKU:</span> {book.sku}</p>
                                <p className="text-sm text-gray-600"><span className="font-medium">Author:</span> {book.author}</p>
                                <p className="text-sm text-gray-600"><span className="font-medium">ISBN:</span> {book.isbn}</p>
                            </div>
                        </div>
                        <div className="flex flex-col gap-4">
                            <select
                                value={format}
                                onChange={(e) => setFormat(e.target.value)}
                                className={`w-full sm:w-48 p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 outline-none
                                    ${(!book.physical_price && !book.softcopy_price) ? 'text-red-500' : 'text-gray-600'}`}
                                disabled={(!book.physical_price && !book.softcopy_price) || (book.type !== 'both' && book.type !== 'physical' && book.type !== 'softcopy')}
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
                            <div className="flex gap-3 items-center">
                                <button
                                    onClick={handleAddToWishlist}
                                    disabled={wishlistStatus}
                                    className={`w-12 h-12 flex items-center justify-center rounded-full border-2 transition-colors duration-200
                                        ${wishlistStatus
                                            ? 'border-gray-300 bg-gray-200 text-gray-400 cursor-not-allowed'
                                            : 'border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-[#292929]'}`}
                                >
                                    <Heart size={20} fill={wishlistStatus ? 'currentColor' : 'none'} />
                                </button>
                                {(book.physical_price || book.softcopy_price) && ((format !== 'physical' && format !== 'none') || book.stock > 0 || cartStatus) && (
                                    <button
                                        onClick={handleAddToCart}
                                        disabled={cartStatus}
                                        className={`w-12 h-12 flex items-center justify-center rounded-full border-2 transition-colors duration-200
                                            ${cartStatus
                                                ? 'border-gray-300 bg-gray-200 text-gray-400 cursor-not-allowed'
                                                : 'border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-[#292929]'}`}
                                    >
                                        <ShoppingCart size={20} />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}