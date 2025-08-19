import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import TopNavigation from '../components/home/TopNavigation'
import SideNavigation from '../components/home/SideNavigation'
import Footer from '../components/home/Footer'
import UserProvider from '../contexts/UserProvider'

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen)
  const closeSidebar = () => setSidebarOpen(false)

  return (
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
  )
}

export default MainLayout;
