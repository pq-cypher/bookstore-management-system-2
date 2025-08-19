import { Routes, Route } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import MainLayout from "../layouts/MainLayout.jsx";
import UserAuthLayout from "../layouts/UserAuthLayout.jsx";
import UserLayout from "../layouts/UserLayout.jsx";
import AdminLayout from "../layouts/AdminLayout.jsx";

import Home from "../pages/Home.jsx";
import Books from "../pages/Books.jsx";
import Book from "../pages/Book.jsx";
import UserLogin from "../pages/UserLogin.jsx";
import UserRegister from "../pages/UserRegister.jsx";
import UserResetPassword from "../pages/UserResetPassword.jsx";
import AdminLogin from "../pages/AdminLogin.jsx";
// 
import UserWishlist from "../pages/user/Wishlist.jsx";
import UserCart from "../pages/user/Cart.jsx";
import UserCheckout from "../pages/user/Checkout.jsx";
import UserDashboard from "../pages/user/Dashboard.jsx";
import UserOrders from "../pages/user/Orders.jsx";
import UserProfile from "../pages/user/Profile.jsx";
// 
import AdminDashboard from "../pages/admin/Dashboard.jsx";
import AdminBooks from "../pages/admin/Books.jsx";
import AdminOrders from "../pages/admin/Orders.jsx";
import AdminInventory from "../pages/admin/Inventory.jsx";
import AdminPickups from "../pages/admin/Pickups.jsx";
import AdminDownloads from "../pages/admin/Downloads.jsx";
import AdminUsers from "../pages/admin/Users.jsx";
// 
import NotFound from "../pages/NotFound.jsx";

export default function App(){
    return(
        <AnimatePresence mode="wait">
            <Routes>
                <Route path="/" element={<MainLayout />}>
                    <Route index element={<Home />}/>
                    <Route path="books" element={<Books />} />
                    <Route path="book" element={<Book />} />
                    <Route path="user-login" element={<UserLogin />} />
                    <Route path="register" element={<UserRegister />} />
                    <Route path="reset-password" element={<UserResetPassword />} />
                    <Route path="admin-login" element={<AdminLogin />} />
                    <Route path="user" element={<UserAuthLayout />} >
                        <Route path="wishlist" element={<UserWishlist />} />
                        <Route path="cart" element={<UserCart />} />
                        <Route path="checkout" element={<UserCheckout />} />
                    </Route>
                </Route>
                <Route path="user" element={<UserLayout />} >
                    <Route path="dashboard" element={<UserDashboard />} />
                    <Route path="orders" element={<UserOrders />} />
                    <Route path="profile" element={<UserProfile />} />
                </Route>
                <Route path="admin" element={<AdminLayout />} >
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="books" element={<AdminBooks />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="inventory" element={<AdminInventory />} />
                    <Route path="pickups" element={<AdminPickups />} />
                    <Route path="downloads" element={<AdminDownloads />} />
                    <Route path="users" element={<AdminUsers />} />
                </Route>
                <Route path="*" element={<NotFound />} />
            </Routes>
        </AnimatePresence>
    );
}