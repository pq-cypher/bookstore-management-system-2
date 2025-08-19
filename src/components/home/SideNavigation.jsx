import { Headset, Heart, Info, Loader, LogIn, LogOut, PenSquare, ShieldUser, ShoppingCart, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useState, useEffect } from 'react';
import unityBookshopLogo from "../../assets/images/unity-bookshop-logo.png";
import { Home, Search } from 'lucide-react';

export default function SideNavigation({ isOpen, closeSidebar }) {
  let [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [isOpen]);

  const navItems = [
    { name: 'Home', icon: Home, path: '/' },
    { name: 'Search Books', icon: Search, path: '/books' },
    { name: 'Wish List', icon: Heart, path: '/user/wishlist' },
    { name: 'Cart', icon: ShoppingCart, path: '/user/cart' },
    { name: 'About Us', icon: Info, path: '/about-us' },
    { name: 'Contact Us', icon: Headset, path: '/contact-us' },
    { name: 'User Login', icon: LogIn, path: '/user-login' },
    { name: 'Register as a new User', icon: PenSquare, path: '/register' },
    { name: 'Admin Login', icon: ShieldUser, path: '/admin-login' },
  ];

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => !isLoggingOut && closeSidebar()}
        ></div>
      )}

      <aside
        className={`overflow-y-auto fixed top-0 right-0 h-full bg-[#292929] z-40 w-3/4 max-w-xs transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : 'translate-x-full'} lg:translate-x-0 lg:static lg:block lg:w-[300px] shadow-lg`}
      >
        {/* Close button (mobile only) */}
        <div className="sticky top-0 right-0 flex justify-start px-3 h-[60px] bg-[#292929] border-b border-yellow-400/20 lg:border-none">
          <button onClick={() => !isLoggingOut && closeSidebar()} className="lg:hidden text-yellow-400 hover:text-black hover:bg-yellow-400 rounded-full p-2 transition-all duration-200">
            <X size={24} />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex flex-col px-4 py-6">
          {navItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-start gap-3 py-4 rounded-lg transition-all duration-200 text-sm border-b border-yellow-400/20 px-3 ${
                  isActive
                    ? 'text-yellow-400 font-medium bg-yellow-400/10'
                    : 'text-white hover:bg-yellow-400 hover:text-black'
                }`
              }
              onClick={() => !isLoggingOut && closeSidebar()}
            >
              <item.icon size={16} className="group-hover:scale-110 transition-transform" />
              <span className="text-base">{item.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logo at the bottom */}
        <div className="mt-auto px-4 py-8 flex justify-center lg:hidden">
          <img src={unityBookshopLogo} alt="Unity Bookshop Logo" className="max-w-[180px] w-full opacity-90 hover:opacity-100 transition-opacity duration-200" />
        </div>
      </aside>
    </>
  );
}