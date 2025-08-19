import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import TopNavigation from '../components/user/TopNavigation'
import SideNavigation from '../components/user/SideNavigation'
import Footer from '../components/user/Footer'
import UserProvider from '../contexts/UserProvider'
import RequireUserAuth from "../components/user/RequireUserAuth";

function UserLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen)
  const closeSidebar = () => setSidebarOpen(false)

  return (
    <RequireUserAuth>
      <UserProvider>
        <div className="flex h-screen bg-white overflow-hidden">
          {/* Main content */}
          <div className="w-full overflow-y-auto">
            <TopNavigation toggleSidebar={toggleSidebar} />
            <main className="w-full">
              <Outlet />
            </main>
            <Footer />
          </div>
          {/* Sidebar */}
          <SideNavigation isOpen={sidebarOpen} closeSidebar={closeSidebar} />
        </div>
      </UserProvider>
    </RequireUserAuth>

  )
}

export default UserLayout;
