import { useContext } from 'react';
import { Heart, Menu, ShoppingCart, UserCircle } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import unityBookshopLogo from '../../assets/images/unity-bookshop-logo.png';
import UserContext from '../../contexts/UserContext.js';

export default function TopNavigation({ toggleSidebar }) {
  const { wishlistItemsCount, setWishlistItemsCount, cartItemsCount, setCartItemsCount } = useContext(UserContext);

  return (
    <header className="w-full h-[60px] bg-[#212121] shadow-lg flex items-center justify-between sticky top-0 z-30 px-4 sm:px-6">
      <NavLink to="/" className="h-[36px] flex items-center">
        <img
          src={unityBookshopLogo}
          alt="Unity Bookshop Logo"
          className="h-full w-auto object-contain hover:scale-105 transition-transform duration-200"
        />
      </NavLink>

      <div className="flex items-center gap-2">
        <NavLink
          to="/user/wishlist"
          className="relative flex items-center justify-center w-[40px] h-full text-[#FFC107] hover:bg-[#FFC107] hover:text-[#212121] transition-all duration-200"
        >
          <Heart size={14} />
          <span className="absolute top-[-5px] right-[5px] bg-[#FFC107] text-[#212121] text-[9px] rounded-full size-[12px] flex items-center justify-center font-sans">
            {wishlistItemsCount}
          </span>
        </NavLink>

        <NavLink
          to="/user/cart"
          className="relative flex items-center justify-center w-[40px] h-full text-[#FFC107] hover:bg-[#FFC107] hover:text-[#212121] transition-all duration-200"
        >
          <ShoppingCart size={14} />
          <span className="absolute top-[-5px] right-[5px] bg-[#FFC107] text-[#212121] text-[9px] rounded-full size-[12px] flex items-center justify-center font-sans">
            {cartItemsCount}
          </span>
        </NavLink>

        <NavLink
          to="/user/dashboard"
          className="flex items-center justify-center w-[40px] h-full text-[#FFC107] hover:bg-[#FFC107] hover:text-[#212121] transition-all duration-200"
        >
          <UserCircle size={14} />
        </NavLink>

        <button
          onClick={toggleSidebar}
          className="h-full w-[40px] flex items-center justify-center lg:hidden text-[#FFC107] hover:bg-[#FFC107] hover:text-[#212121] transition-all duration-200"
        >
          <Menu size={24} />
        </button>
      </div>
    </header>
  );
}