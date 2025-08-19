import { useContext } from 'react';
import { Heart, Menu, ShoppingCart, UserCircle } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import unityBookshopLogo from "../../assets/images/unity-bookshop-logo.png";
import UserContext from '../../contexts/UserContext.js';

export default function TopNavigation({ toggleSidebar }) {
  const { wishlistItemsCount, setWishlistItemsCount, cartItemsCount, setCartItemsCount } = useContext(UserContext);

  return (
    <header className="w-full h-[70px] bg-[#292929] shadow-lg flex items-center justify-between sticky top-0 z-30 px-4">
      <div className="flex items-center justify-center gap-3">
        <NavLink to="/" className="h-[40px]">
          <img 
            src={unityBookshopLogo} 
            alt="Unity Bookshop Logo" 
            className="h-full w-auto object-contain hover:scale-105 transition-transform duration-200" 
          />
        </NavLink>
      </div>

      <div className="flex items-center gap-4">
        <NavLink 
          to="/user/wishlist" 
          className="relative group flex items-center justify-center w-10 h-10 text-yellow-400 hover:bg-yellow-400 hover:text-black rounded-full transition-all duration-200"
        >
          <Heart size={18} className="group-hover:scale-110 transition-transform" />
          <span className="absolute -top-1 -right-1 bg-yellow-400 text-black text-[10px] rounded-full w-5 h-5 flex items-center justify-center font-sans">
            {wishlistItemsCount}
          </span>
        </NavLink>

        <NavLink 
          to="/user/cart" 
          className="relative group flex items-center justify-center w-10 h-10 text-yellow-400 hover:bg-yellow-400 hover:text-black rounded-full transition-all duration-200"
        >
          <ShoppingCart size={18} className="group-hover:scale-110 transition-transform" />
          <span className="absolute -top-1 -right-1 bg-yellow-400 text-black text-[10px] rounded-full w-5 h-5 flex items-center justify-center font-sans">
            {cartItemsCount}
          </span>
        </NavLink>

        <NavLink 
          to="/user/dashboard" 
          className="flex items-center justify-center w-10 h-10 text-yellow-400 hover:bg-yellow-400 hover:text-black rounded-full transition-all duration-200"
        >
          <UserCircle size={18} className="hover:scale-110 transition-transform" />
        </NavLink>

        <button 
          onClick={toggleSidebar} 
          className="h-10 w-10 flex items-center justify-center lg:hidden text-yellow-400 hover:bg-yellow-400 hover:text-black rounded-full transition-all duration-200"
        >
          <Menu size={24} />
        </button>
      </div>
    </header>
  );
}