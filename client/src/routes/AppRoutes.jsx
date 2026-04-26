import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from '../auth/ProtectedRoute';
import LoadingScreen from '../common/LoadingScreen';

// Lazy loaded pages for performance optimization
const Home = lazy(() => import('../pages/Home'));
const Login = lazy(() => import('../pages/Login'));
const Signup = lazy(() => import('../pages/Signup'));
const Products = lazy(() => import('../pages/Products'));
const ProductDetails = lazy(() => import('../pages/ProductDetails'));
const ProductLandingPage = lazy(() => import('../pages/ProductLandingPage'));
const ShapeListingPage = lazy(() => import('../pages/ShapeListingPage'));
const TemplateGalleryPage = lazy(() => import('../pages/TemplateGalleryPage'));
const Dashboard = lazy(() => import('../pages/Dashboard'));
const AdminDashboard = lazy(() => import('../pages/AdminDashboard'));
const AdminProducts = lazy(() => import('../pages/AdminProducts'));
const AdminCategories = lazy(() => import('../pages/AdminCategories'));
const AdminOrders = lazy(() => import('../pages/AdminOrders'));
const AdminUsers = lazy(() => import('../pages/AdminUsers'));
const SellerDashboard = lazy(() => import('../pages/SellerDashboard'));
const Projects = lazy(() => import('../pages/Projects'));
const DesignEditor = lazy(() => import('../pages/DesignEditor')); // Canvas loaded lazily!
const Cart = lazy(() => import('../pages/Cart'));
const Checkout = lazy(() => import('../pages/Checkout'));
const Orders = lazy(() => import('../pages/Orders'));
const SavedDesigns = lazy(() => import('../pages/SavedDesigns'));
const Wishlist = lazy(() => import('../pages/Wishlist'));
const NotFound = lazy(() => import('../pages/NotFound'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingScreen label="Loading..." />}>
      <Routes>
        <Route
          path="/seller"
          element={
            <ProtectedRoute roles={['SELLER', 'ADMIN']}>
              <SellerDashboard />
            </ProtectedRoute>
          }
        />

        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          {/* VistaPrint Flow Routes */}
          <Route path="/product/:category" element={<ProductLandingPage />} />
          <Route path="/product/:category/:shape" element={<ShapeListingPage />} />
          <Route path="/product/:category/:shape/:productId" element={<ProductDetails />} />
          <Route path="/product/:category/:shape/:productId/templates" element={<TemplateGalleryPage />} />
          <Route path="/product/:category/:productId/templates" element={<TemplateGalleryPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/saved-designs" element={<SavedDesigns />} />
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <Cart />
              </ProtectedRoute>
            }
          />
          <Route
            path="/wishlist"
            element={
              <ProtectedRoute>
                <Wishlist />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <Orders />
              </ProtectedRoute>
            }
          />
          <Route path="/projects" element={<Projects />} />
          {/* Lazy load Canva editor specifically when reaching the route */}
          <Route
            path="/editor/:id"
            element={<DesignEditor />}
          />
        </Route>

        <Route
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/users" element={<AdminUsers />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>

        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
