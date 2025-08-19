import { useState, useEffect, useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, ArrowRight, Search, LogIn, ChevronLeft, ChevronRight, BookOpen, PenBox, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import UserContext from '../contexts/UserContext.js';

export default function Home() {
    const { wishlistItemsCount, setWishlistItemsCount, cartItemsCount, setCartItemsCount } = useContext(UserContext);
    const [trendingBooks, setTrendingBooks] = useState([]);
    const [carouselIndex, setCarouselIndex] = useState(0);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [notification, setNotification] = useState(null);
    const [wishlistStatus, setWishlistStatus] = useState({});
    const [cartStatus, setCartStatus] = useState({});
    const [formats, setFormats] = useState({});
    const [visibleItems, setVisibleItems] = useState(3);
    const navigate = useNavigate();

    // Fetch trending books and check auth status on mount
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Check authentication
                const authResponse = await fetch('/api/user/check-auth.php', {
                    method: 'GET',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                });
                if (!authResponse.ok) throw new Error('Failed to check authentication');
                const authData = await authResponse.json();
                setIsAuthenticated(authData.isAuthenticated);

                // Fetch trending books
                const booksResponse = await fetch('/api/books/list.php?limit=10', {
                    method: 'GET',
                    headers: { 'Content-Type': 'application/json' },
                });
                if (!booksResponse.ok) throw new Error('Failed to fetch books');
                const booksData = await booksResponse.json();
                if (booksData.success) {
                    setTrendingBooks(booksData.books);
                    setWishlistStatus(booksData.books.reduce((acc, book) => ({ ...acc, [book.id]: false }), {}));
                    setCartStatus(booksData.books.reduce((acc, book) => ({ ...acc, [book.id]: false }), {}));
                    setFormats(booksData.books.reduce((acc, book) => ({ ...acc, [book.id]: book.type === 'both' ? 'physical' : book.type }), {}));

                    // Fetch initial wishlist and cart counts
                    if (authData.isAuthenticated) {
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
                    setNotification({ type: 'error', message: booksData.message || 'Failed to load trending books' });
                }
            } catch (err) {
                setNotification({ type: 'error', message: 'An error occurred while loading data' });
                console.error(err);
            }
        };
        fetchData();
    }, [setWishlistItemsCount, setCartItemsCount]);

    // Clear notification after 5 seconds
    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => setNotification(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [notification]);

    // Handle resize for visible items in carousel
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 640) {
                setVisibleItems(1);
            } else if (window.innerWidth < 1024) {
                setVisibleItems(2);
            } else {
                setVisibleItems(3);
            }
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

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

    // Carousel navigation
    const handlePrev = () => {
        setCarouselIndex((prev) => Math.max(0, prev - 1));
    };
    const handleNext = () => {
        setCarouselIndex((prev) => Math.min(prev + 1, Math.ceil(trendingBooks.length / visibleItems) - 1));
    };

    // Animation variants
    const heroVariants = {
        initial: { opacity: 0, scale: 0.95 },
        animate: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
    };

    const cardVariants = {
        initial: { opacity: 0, y: 50 },
        animate: { opacity: 1, y: 0, transition: { duration: 0.5 } },
    };

    const notificationVariants = {
        initial: { opacity: 0, y: -50 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -50 },
    };

    return (
        <div className="w-full min-h-screen bg-white">
            {/* Notification */}
            <AnimatePresence>
                {notification && (
                    <motion.div
                        className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full shadow-lg text-white text-sm font-medium
                            ${notification.type === 'success' ? 'bg-yellow-400' : 
                              notification.type === 'error' ? 'bg-red-500' : 
                              'bg-[#292929]'}`}
                        variants={notificationVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        transition={{ duration: 0.3 }}
                    >
                        {notification.message}
                        <button onClick={() => setNotification(null)} className="ml-4">
                            <X size={14} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Hero Section */}
            <section className="relative w-full h-[70vh] overflow-hidden bg-gradient-to-br from-[#292929] to-black">
                <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4">
                    <motion.h1 
                        className="text-4xl sm:text-5xl font-extrabold text-yellow-400 leading-tight mb-4"
                        variants={heroVariants}
                        initial="initial"
                        animate="animate"
                    >
                        Explore Endless Stories at Unity Bookshop
                    </motion.h1>
                    <motion.p 
                        className="text-lg sm:text-xl text-gray-300 max-w-2xl mb-8"
                        variants={heroVariants}
                        initial="initial"
                        animate="animate"
                    >
                        Find your next adventure with our vast selection of books. Shop conveniently and discover new favorites.
                    </motion.p>
                    <motion.div 
                        className="flex flex-wrap gap-4 justify-center"
                        variants={heroVariants}
                        initial="initial"
                        animate="animate"
                    >
                        <NavLink to="/books" className="bg-yellow-400 text-[#292929] px-6 py-3 rounded-full font-bold hover:bg-yellow-300 transition-colors flex items-center gap-2">
                            Search Books <Search size={18} />
                        </NavLink>
                        <NavLink to="/user-login" className="border-2 border-yellow-400 text-yellow-400 px-6 py-3 rounded-full font-bold hover:bg-yellow-400 hover:text-[#292929] transition-colors flex items-center gap-2">
                            Login <LogIn size={18} />
                        </NavLink>
                        <NavLink to="/register" className="border-2 border-yellow-400 text-yellow-400 px-6 py-3 rounded-full font-bold hover:bg-yellow-400 hover:text-[#292929] transition-colors flex items-center gap-2">
                            Register <PenBox size={18} />
                        </NavLink>
                    </motion.div>
                </div>
            </section>

            {/* Popular Section */}
            <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
                <h2 className="text-3xl font-bold text-[#292929] mb-10 text-center">Popular</h2>
                <div className="relative max-w-6xl mx-auto">
                    <div className="overflow-hidden">
                        <motion.div
                            className="flex"
                            animate={{ x: `-${carouselIndex * 100}%` }}
                            transition={{ type: 'spring', stiffness: 120 }}
                        >
                            {trendingBooks.map((book) => (
                                <div 
                                    key={book.id} 
                                    className="flex-shrink-0 px-2" 
                                    style={{ width: `calc(100% / ${visibleItems})` }}
                                >
                                    <motion.div 
                                        className="bg-gray-50 rounded-2xl p-4 shadow-md h-full"
                                        variants={cardVariants}
                                        initial="initial"
                                        animate="animate"
                                    >
                                        <img 
                                            src={`/api/images/book-cover/${book.id}.png`} 
                                            alt={book.title} 
                                            className="w-full h-48 object-contain mb-4" 
                                        />
                                        <p className="text-sm text-gray-500 capitalize mb-1">{book.genre}</p>
                                        <h3 className="text-lg font-semibold text-[#292929] truncate mb-2">{book.title}</h3>
                                        <div className="text-sm text-gray-700 mb-1">
                                            <span className="font-medium">Physical:</span> {book.physical_price ? Number(book.physical_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' }) : 'N/A'}
                                        </div>
                                        {(book.type === 'physical' || book.type === 'both') && (
                                            <div className="text-sm text-gray-700 mb-1">
                                                <span className="font-medium">Stock:</span> {book.stock > 0 ? book.stock : 'Out of stock'}
                                            </div>
                                        )}
                                        <div className="text-sm text-gray-700 mb-3">
                                            <span className="font-medium">Softcopy:</span> {book.softcopy_price ? Number(book.softcopy_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' }) : 'N/A'}
                                        </div>
                                        <select
                                            value={formats[book.id]}
                                            onChange={(e) => handleFormatChange(book.id, e.target.value)}
                                            className="w-full border border-gray-300 rounded-md p-2 text-sm mb-4 focus:border-yellow-400 focus:outline-none"
                                            disabled={book.type !== 'both'}
                                        >
                                            {(book.type === 'physical' || book.type === 'both') && <option value="physical">Physical</option>}
                                            {(book.type === 'softcopy' || book.type === 'both') && <option value="softcopy">Softcopy</option>}
                                        </select>
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => handleAddToWishlist(book.id)}
                                                disabled={wishlistStatus[book.id]}
                                                className={`p-2 rounded-full ${wishlistStatus[book.id] ? 'bg-gray-200 text-gray-400' : 'border border-yellow-300 bg-yellow-50 text-yellow-700 hover:bg-yellow-400 hover:text-white'} transition-colors`}
                                            >
                                                <Heart size={20} fill={wishlistStatus[book.id] ? 'currentColor' : 'none'} />
                                            </button>
                                            {(formats[book.id] !== 'physical' || book.stock > 0 || cartStatus[book.id]) && (
                                                <button 
                                                    onClick={() => handleAddToCart(book.id)}
                                                    disabled={cartStatus[book.id]}
                                                    className={`p-2 rounded-full ${cartStatus[book.id] ? 'bg-gray-200 text-gray-400' : 'border border-yellow-300 bg-yellow-50 text-yellow-700 hover:bg-yellow-400 hover:text-white'} transition-colors`}
                                                >
                                                    <ShoppingCart size={20} />
                                                </button>
                                            )}
                                            <NavLink to={`/book?id=${book.id}`} className="flex-1 bg-transparent text-[#333] py-2 rounded-md text-center font-medium border border-[#292929] hover:bg-black transition-colors">
                                                View Details
                                            </NavLink>
                                        </div>
                                    </motion.div>
                                </div>
                            ))}
                        </motion.div>
                    </div>
                    <div className="flex justify-between mt-6">
                        <button 
                            onClick={handlePrev} 
                            disabled={carouselIndex === 0} 
                            className="bg-yellow-400 text-[#292929] p-3 rounded-full disabled:opacity-50 hover:bg-yellow-300 transition-colors"
                        >
                            <ChevronLeft size={24} />
                        </button>
                        <button 
                            onClick={handleNext} 
                            disabled={carouselIndex >= Math.ceil(trendingBooks.length / visibleItems) - 1} 
                            className="bg-yellow-400 text-[#292929] p-3 rounded-full disabled:opacity-50 hover:bg-yellow-300 transition-colors"
                        >
                            <ChevronRight size={24} />
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}