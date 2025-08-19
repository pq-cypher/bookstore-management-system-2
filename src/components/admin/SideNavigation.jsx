import { Book, BookUp, Box, CircleUser, FolderDown, Folders, Layers, Loader, LogOut, ShoppingCart, Users, X } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import unityBookshopLogo from '../../assets/images/unity-bookshop-logo.png';
import { Home, Search, SquarePen, PlusSquare } from 'lucide-react';

export default function SideNavigation({ isOpen, closeSidebar }) {
  let [isLoggingOut, setIsLoggingOut] = useState(false);
  let navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [isOpen]);

  const navItems = [
    { name: 'Dashboard', icon: Home, path: '/admin/dashboard' },
    { name: 'Books', icon: Book, path: '/admin/books' },
    { name: 'Orders', icon: ShoppingCart, path: '/admin/orders' },
    { name: 'Inventory', icon: Layers, path: '/admin/inventory' },
    { name: 'Pickup History', icon: BookUp, path: '/admin/pickups' },
    { name: 'Download History', icon: FolderDown, path: '/admin/downloads' },
    { name: 'Users', icon: Users, path: '/admin/users' },
  ];

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const response = await fetch('/api/admin/logout.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        alert('An error occurred, Try again');
        throw new Error(`Server error: ${response.status}`);
      }

      let data;
      try {
        data = await response.json();
      } catch (parseError) {
        console.error('Failed to parse response JSON:', parseError);
        alert('An error occurred, Try again');
        throw new Error('Invalid response format from server.');
      }

      if (typeof data !== 'object' || data === null) {
        throw new Error('Invalid response format from server.');
      }

      if (data.success === true) {
        navigate('/admin-login');
      } else {
        const errorMsg = data.message || 'Failed to logout';
        throw new Error(errorMsg);
      }
    } catch (err) {
      setIsLoggingOut(false);
      console.error('Failed to logout:', err);
    }
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-[#212121] bg-opacity-70 z-30 lg:hidden"
          onClick={() => !isLoggingOut && closeSidebar()}
        ></div>
      )}

      <aside
        className={`fixed top-0 right-0 h-full bg-[#292929] z-40 w-3/4 max-w-[260px] transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : 'translate-x-full'} lg:translate-x-0 lg:static lg:block lg:w-[240px] shadow-lg`}
      >
        <div className="flex items-center justify-between p-4 border-b border-[#FFC107]/20">
          <img
            src={unityBookshopLogo}
            alt="Unity Bookshop Logo"
            className="max-w-[140px] w-full opacity-90 hover:opacity-100 transition-opacity duration-200"
          />
          <button
            onClick={() => !isLoggingOut && closeSidebar()}
            className="lg:hidden text-[#FFC107] hover:bg-[#FFC107] hover:text-[#212121] rounded-full p-2 transition-all duration-200"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex flex-col px-4 py-4">
          {navItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 py-3 px-2 rounded-lg text-sm transition-all duration-200 border-b border-[#FFC107]/10
                  ${isActive ? 'text-[#FFC107] font-medium bg-[#FFC107]/10' : 'text-white hover:bg-[#FFC107] hover:text-[#212121]'}`
              }
              onClick={() => !isLoggingOut && closeSidebar()}
            >
              <item.icon size={16} />
              <span>{item.name}</span>
            </NavLink>
          ))}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 py-3 px-2 rounded-lg text-sm text-red-400 hover:bg-red-400 hover:text-[#212121] transition-all duration-200 border-b border-[#FFC107]/10"
            disabled={isLoggingOut}
          >
            <LogOut size={14} />
            Logout {isLoggingOut && <Loader className="animate-spin" size={14} />}
          </button>
        </nav>
      </aside>
    </>
  );
}