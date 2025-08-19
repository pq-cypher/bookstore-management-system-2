import { Menu } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import unityBookshopLogoOnly from '../../assets/images/unity-bookshop-logo-only.png';

export default function TopNavigation({ toggleSidebar }) {
  return (
    <header className="w-full h-[60px] bg-[#212121] shadow-lg px-4 sm:px-6 flex items-center justify-between lg:justify-end sticky top-0 z-30">
      <div className="flex items-center gap-2">
        <NavLink to="/" className="w-9 h-9 flex items-center">
          <img
            src={unityBookshopLogoOnly}
            alt="Unity Bookshop Logo"
            className="w-full h-full object-contain hover:scale-105 transition-transform duration-200"
          />
        </NavLink>
        <div className="text-left leading-tight">
          <h1 className="text-sm font-semibold text-[#FFC107]">UNITY BOOKSHOP</h1>
          <p className="text-xs text-[#FFC107]/80">Bookstore Management System</p>
        </div>
      </div>

      <button
        onClick={toggleSidebar}
        className="block lg:hidden text-[#FFC107] hover:bg-[#FFC107] hover:text-[#212121] rounded-full p-2 transition-all duration-200"
        aria-label="Toggle Sidebar"
      >
        <Menu size={20} />
      </button>
    </header>
  );
}