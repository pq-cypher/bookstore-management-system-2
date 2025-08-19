import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePaystackPayment } from 'react-paystack';
const PAYSTACK_PUBLIC_KEY = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;

export default function UserCheckout() {
  const [cartItems, setCartItems] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [error, setError] = useState(null);
  const [paymentMethod] = useState('paystack');
  const [loading, setLoading] = useState(false);
  const [paymentConfig, setPaymentConfig] = useState(null);
  const navigate = useNavigate();

  const initializePayment = usePaystackPayment(paymentConfig || {});

  // Fetch cart and check auth status on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/user/check-auth.php', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        if (!response.ok) {
          throw new Error(
            response.status === 401 ? 'Please log in to proceed with checkout' : 'Failed to check authentication'
          );
        }
        const data = await response.json();
        setIsAuthenticated(data.isAuthenticated);
        setUserEmail(data.user.email || '');
        if (!data.isAuthenticated) {
          navigate('/user-login', { state: { error: 'Please log in to proceed with checkout' } });
        } else {
          fetchCart();
        }
      } catch (err) {
        setError(err.message || 'An error occurred while checking authentication');
        console.error(err);
      }
    };

    const fetchCart = async () => {
      try {
        const response = await fetch('/api/cart/list.php', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        if (!response.ok) {
          throw new Error(
            response.status === 400 ? 'Invalid cart request' :
            response.status === 401 ? 'Unauthorized access' :
            'Failed to fetch cart'
          );
        }
        const data = await response.json();
        if (data.success) {
          if (data.items.length === 0) {
            setError('Your cart is empty');
            navigate('/user/cart');
          } else {
            const validItems = data.items.filter(item => {
              const quantity = parseInt(item.quantity);
              return !isNaN(quantity) && quantity > 0;
            });
            if (validItems.length === 0) {
              setError('All cart items have invalid quantities');
              navigate('/user/cart');
            } else {
              const uniqueItems = validItems.reduce((acc, item) => {
                const key = `${item.book_id}-${item.format}`;
                if (!acc[key]) {
                  acc[key] = item;
                }
                return acc;
              }, {});
              setCartItems(Object.values(uniqueItems));
            }
          }
        } else {
          setError(data.message || 'Failed to load cart');
        }
      } catch (err) {
        setError(err.message || 'An error occurred while loading cart');
        console.error(err);
      }
    };

    checkAuth();
  }, [navigate]);

  // Clear error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // Effect to trigger payment when paymentConfig is updated
  useEffect(() => {
    if (paymentConfig) {
      if (!paymentConfig.email || paymentConfig.amount <= 0 || !paymentConfig.reference || !paymentConfig.publicKey) {
        setError('Invalid payment configuration');
        setLoading(false);
        setPaymentConfig(null);
        return;
      }
      initializePayment({
        onSuccess: async (transaction) => {
          try {
            const verifyResponse = await fetch('/api/payments/verify.php', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({ reference: transaction.reference }),
            });
            const verifyData = await verifyResponse.json();
            if (verifyData.success) {
              navigate('/user/orders', { state: { orderId: paymentConfig.orderId } });
            } else {
              setError(verifyData.message || 'Payment verification failed');
              setLoading(false);
            }
          } catch (err) {
            setError('An error occurred while verifying payment: ' + err.message);
            console.error("Verification error:", err);
            setLoading(false);
          }
          setPaymentConfig(null);
        },
        onClose: () => {
          setError('Payment cancelled');
          setLoading(false);
          setPaymentConfig(null);
        },
      });
    }
  }, [paymentConfig, initializePayment, navigate]);

  // Calculate total price
  const calculateTotalPrice = () => {
    return cartItems.reduce((total, item) => {
      const price = item.format === 'physical' ? item.physical_price : item.softcopy_price;
      return total + (price || 0) * item.quantity;
    }, 0);
  };

  // Handle checkout and payment
  const handleCheckout = async () => {
    setLoading(true);
    setPaymentConfig(null);
    try {
      const items = cartItems.map(item => ({
        book_id: parseInt(item.book_id),
        quantity: parseInt(item.quantity),
        format: item.format,
      }));

      for (const item of items) {
        if (!item.book_id || item.book_id <= 0) {
          throw new Error(`Invalid book ID for ${item.title || 'item'}`);
        }
        if (isNaN(item.quantity) || item.quantity <= 0) {
          throw new Error(`Invalid quantity for ${item.title || 'item'}`);
        }
        if (!['physical', 'softcopy'].includes(item.format)) {
          throw new Error(`Invalid format for ${item.title || 'item'}`);
        }
      }

      const response = await fetch('/api/orders/create.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ items }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          response.status === 400 ? (errorData.message || 'Invalid order data') :
          response.status === 401 ? 'Unauthorized access' :
          response.status === 500 ? 'Server error during order creation' :
          'Failed to create order'
        );
      }
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Failed to create order');
      }

      const orderId = data.order_id;
      const paymentResponse = await fetch('/api/payments/initialize.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ order_id: orderId }),
      });
      const paymentData = await paymentResponse.json();
      if (paymentData.success) {
        const totalAmount = calculateTotalPrice();
        if (totalAmount <= 0) {
          throw new Error('Invalid total amount for payment');
        }
        if (!userEmail && !paymentData.email) {
          throw new Error('User email is required for payment');
        }
        const config = {
          reference: paymentData.reference,
          email: userEmail || 'fallback@example.com',
          amount: totalAmount * 100,
          publicKey: PAYSTACK_PUBLIC_KEY,
          orderId,
        };
        setPaymentConfig(config);
      } else {
        throw new Error(paymentData.message || 'Failed to initialize payment');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while processing checkout');
      console.error("Checkout error:", err);
      setLoading(false);
      setPaymentConfig(null);
    }
  };

  const hasPhysicalBooks = cartItems.some(item => item.format === 'physical');

  // Animation variants
  const containerVariants = {
    initial: { opacity: 0, y: 50 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <h1 className="text-4xl font-extrabold text-[#1a1a1a] tracking-tight">Checkout</h1>
        <nav className="flex gap-2 text-sm text-gray-500 mt-3">
          <NavLink to="/" className="text-[#ffcc00] hover:underline font-medium">Home</NavLink>
          <span className="text-gray-400">&gt;</span>
          <NavLink to="/user/cart" className="text-[#ffcc00] hover:underline font-medium">My Cart</NavLink>
          <span className="text-gray-400">&gt;</span>
          <span className="text-[#1a1a1a] font-medium">Checkout</span>
        </nav>
      </div>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            className="max-w-7xl mx-auto bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-center text-sm font-medium"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      {cartItems.length > 0 && (
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:gap-8">
          {/* Checkout Info */}
          <motion.div
            className="lg:w-1/2 mb-8 lg:mb-0"
            variants={containerVariants}
            initial="initial"
            animate="animate"
          >
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <h2 className="text-2xl font-bold text-[#1a1a1a] mb-4">Checkout Information</h2>
              {hasPhysicalBooks && (
                <p className="text-sm text-gray-600 mb-4">
                  Physical books must be picked up at the bookstore. No delivery is available.
                </p>
              )}
              <p className="text-sm text-gray-600 mb-4">
                Softcopy books will be available for download after payment.
              </p>
              <h3 className="text-lg font-semibold text-[#1a1a1a] mb-2">Payment Method</h3>
              <p className="text-sm text-gray-600">Paystack</p>
            </div>
          </motion.div>

          {/* Order Summary */}
          <motion.div
            className="lg:w-1/2"
            variants={containerVariants}
            initial="initial"
            animate="animate"
            transition={{ delay: 0.2 }}
          >
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <h2 className="text-2xl font-bold text-[#1a1a1a] mb-4">Order Summary</h2>
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div key={`${item.book_id}-${item.format}`} className="flex items-center border-b border-gray-200 pb-4">
                    <img
                      src={`/api/images/book-cover/${item.book_id}.png`}
                      alt={item.title}
                      className="w-20 h-20 object-contain rounded-md mr-4"
                      onError={(e) => { e.target.src = '/placeholder-book-cover.png'; }}
                    />
                    <div className="flex-1">
                      <p className="text-base font-semibold text-[#1a1a1a]">{item.title}</p>
                      <p className="text-sm text-gray-600 capitalize">Format: {item.format}</p>
                      <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                    </div>
                    <p className="text-base font-medium text-[#1a1a1a]">
                      {Number(item.format === 'physical' ? item.physical_price : item.softcopy_price).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })} x {item.quantity}
                    </p>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-4">
                  <p className="text-lg font-semibold text-[#1a1a1a]">Total:</p>
                  <p className="text-lg font-semibold text-[#1a1a1a]">
                    {Number(calculateTotalPrice()).toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}
                  </p>
                </div>
                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-semibold text-sm transition-colors
                    ${loading ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-[#ffcc00] text-[#1a1a1a] hover:bg-[#e6b800]'}`}
                >
                  {loading ? (
                    <>
                      <Loader size={20} className="animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      Proceed to Payment <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}