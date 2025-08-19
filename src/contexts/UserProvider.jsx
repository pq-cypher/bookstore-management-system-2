import React, { useState, useEffect } from "react";
import UserContext from './UserContext';

const UserProvider = ({ children }) => {
  const [wishlistItemsCount, setWishlistItemsCount] = useState(0);
  const [cartItemsCount, setCartItemsCount] = useState(0);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        // Fetch wishlist count
        const wishlistResponse = await fetch('/api/wishlist/list.php', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        const wishlistData = await wishlistResponse.json();
        if (wishlistData.success) {
          setWishlistItemsCount(wishlistData.books?.length || 0);
        }

        // Fetch cart count
        const cartResponse = await fetch('/api/cart/list.php', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });
        const cartData = await cartResponse.json();
        if (cartData.success) {
          setCartItemsCount(cartData.items?.length || 0);
        }
      } catch (error) {
        console.error('Error fetching counts:', error);
      }
    };

    fetchCounts();
  }, []);

  return (
    <UserContext.Provider
      value={{
        wishlistItemsCount,
        setWishlistItemsCount,
        cartItemsCount,
        setCartItemsCount,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;