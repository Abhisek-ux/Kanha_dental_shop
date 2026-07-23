import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

// Layouts
import MainLayout      from './components/layout/MainLayout.jsx';
import AdminLayout     from './components/layout/AdminLayout.jsx';
import EmployeeLayout  from './components/layout/EmployeeLayout.jsx';
import SuperAdminLayout from './components/layout/SuperAdminLayout.jsx';

// Auth Pages
import LoginPage    from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import ResetPasswordPage  from './pages/ResetPasswordPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import FAQPage from './pages/FAQPage.jsx';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx';
import TermsOfServicePage from './pages/TermsOfServicePage.jsx';
import ReturnPolicyPage from './pages/ReturnPolicyPage.jsx';
import ShippingPolicyPage from './pages/ShippingPolicyPage.jsx';

// User Pages
import HomePage         from './pages/user/HomePage.jsx';
import ProductsPage     from './pages/user/ProductsPage.jsx';
import ProductDetailPage from './pages/user/ProductDetailPage.jsx';
import CartPage         from './pages/user/CartPage.jsx';
import CheckoutPage     from './pages/user/CheckoutPage.jsx';
import OrderConfirmPage from './pages/user/OrderConfirmPage.jsx';
import ProfilePage      from './pages/user/ProfilePage.jsx';
import OrdersPage       from './pages/user/OrdersPage.jsx';
import WishlistPage     from './pages/user/WishlistPage.jsx';

// Admin Pages
import AdminDashboard   from './pages/admin/AdminDashboard.jsx';
import AdminProducts    from './pages/admin/AdminProducts.jsx';
import AdminOrders      from './pages/admin/AdminOrders.jsx';
import AdminEmployees   from './pages/admin/AdminEmployees.jsx';
import AdminReports     from './pages/admin/AdminReports.jsx';
import AdminBilling     from './pages/admin/AdminBilling.jsx';
import AdminInventory   from './pages/admin/AdminInventory.jsx';
import AdminCoupons     from './pages/admin/AdminCoupons.jsx';
import AdminActivityLog from './pages/admin/AdminActivityLog.jsx';
import AdminReturns     from './pages/admin/AdminReturns.jsx';
import AdminSuppliers   from './pages/admin/AdminSuppliers.jsx';
import AdminPurchaseOrders from './pages/admin/AdminPurchaseOrders.jsx';
import AdminUsers       from './pages/admin/AdminUsers.jsx';
import BulkProductUpload from './pages/admin/BulkProductUpload.jsx';

// Employee Pages
import EmployeeDashboard  from './pages/employee/EmployeeDashboard.jsx';
import EmployeeAttendance from './pages/employee/EmployeeAttendance.jsx';
import EmployeeBilling    from './pages/employee/EmployeeBilling.jsx';
import EmployeeOrders     from './pages/employee/EmployeeOrders.jsx';

// SuperAdmin Pages
import SuperAdminDashboard from './pages/superadmin/SuperAdminDashboard.jsx';
import SuperAdminRoles     from './pages/superadmin/SuperAdminRoles.jsx';
import SuperAdminSettings  from './pages/superadmin/SuperAdminSettings.jsx';
import SuperAdminUsers     from './pages/superadmin/SuperAdminUsers.jsx';

// Loading spinner
const Spinner = () => (
  <div className="flex items-center justify-center min-h-screen bg-slate-50">
    <div className="text-center">
      <div className="w-12 h-12 border-4 border-sky-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      <div className="text-slate-500 text-sm">Loading Kanha Dental...</div>
    </div>
  </div>
);

// Route guards
const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (role === 'superadmin' && user.role !== 'superadmin') return <Navigate to="/" replace />;
  if (role === 'admin' && !['admin', 'superadmin'].includes(user.role)) return <Navigate to="/" replace />;
  if (role === 'employee' && !['employee', 'admin', 'superadmin'].includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const PublicOnlyRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (user) {
    if (user.role === 'superadmin') return <Navigate to="/superadmin" replace />;
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'employee') return <Navigate to="/employee" replace />;
    return <Navigate to="/" replace />;
  }
  return children;
};

export default function App() {
  return (
    <Routes>
      {/* ── PUBLIC / USER ROUTES ─────────────────────────────── */}
      <Route element={<MainLayout />}>
        <Route path="/"               element={<HomePage />} />
        <Route path="/products"       element={<ProductsPage />} />
        <Route path="/products/:id"   element={<ProductDetailPage />} />
        <Route path="/cart"           element={<CartPage />} />
        <Route path="/wishlist"       element={<WishlistPage />} />
        <Route path="/checkout"       element={<CheckoutPage />} />
        <Route path="/order-confirm/:orderId" element={<OrderConfirmPage />} />
        <Route path="/profile"        element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/orders"         element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
        <Route path="/about"          element={<AboutPage />} />
        <Route path="/contact"        element={<ContactPage />} />
        <Route path="/faq"            element={<FAQPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms-of-service" element={<TermsOfServicePage />} />
        <Route path="/return-policy"  element={<ReturnPolicyPage />} />
        <Route path="/shipping-policy" element={<ShippingPolicyPage />} />
      </Route>

      {/* ── AUTH ─────────────────────────────────────────────── */}
      <Route path="/login"    element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
      <Route path="/register" element={<PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>} />
      <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPasswordPage /></PublicOnlyRoute>} />
      <Route path="/reset-password/:token" element={<PublicOnlyRoute><ResetPasswordPage /></PublicOnlyRoute>} />

      {/* ── ADMIN ROUTES ─────────────────────────────────────── */}
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
        <Route index            element={<AdminDashboard />} />
        <Route path="products"  element={<AdminProducts />} />
        <Route path="bulk-upload" element={<BulkProductUpload />} />
        <Route path="orders"    element={<AdminOrders />} />
        <Route path="employees" element={<AdminEmployees />} />
        <Route path="reports"   element={<AdminReports />} />
        <Route path="billing"   element={<AdminBilling />} />
        <Route path="inventory" element={<AdminInventory />} />
        <Route path="coupons"   element={<AdminCoupons />} />
        <Route path="activity"  element={<AdminActivityLog />} />
        <Route path="returns"   element={<AdminReturns />} />
        <Route path="suppliers" element={<AdminSuppliers />} />
        <Route path="purchase-orders" element={<AdminPurchaseOrders />} />
        <Route path="users"     element={<AdminUsers />} />
      </Route>

      {/* ── EMPLOYEE ROUTES ──────────────────────────────────── */}
      <Route path="/employee" element={<ProtectedRoute role="employee"><EmployeeLayout /></ProtectedRoute>}>
        <Route index            element={<EmployeeDashboard />} />
        <Route path="attendance" element={<EmployeeAttendance />} />
        <Route path="billing"   element={<EmployeeBilling />} />
        <Route path="orders"    element={<EmployeeOrders />} />
      </Route>

      {/* ── SUPERADMIN ROUTES ────────────────────────────────── */}
      <Route path="/superadmin" element={<ProtectedRoute role="superadmin"><SuperAdminLayout /></ProtectedRoute>}>
        <Route index             element={<SuperAdminDashboard />} />
        {/* Reuse admin pages for product/order/etc management */}
        <Route path="products"   element={<AdminProducts />} />
        <Route path="bulk-upload" element={<BulkProductUpload />} />
        <Route path="orders"     element={<AdminOrders />} />
        <Route path="inventory"  element={<AdminInventory />} />
        <Route path="coupons"    element={<AdminCoupons />} />
        <Route path="activity"   element={<AdminActivityLog />} />
        <Route path="returns"    element={<AdminReturns />} />
        <Route path="suppliers"  element={<AdminSuppliers />} />
        <Route path="purchase-orders" element={<AdminPurchaseOrders />} />
        <Route path="billing"    element={<AdminBilling />} />
        <Route path="employees"  element={<AdminEmployees />} />
        <Route path="users"      element={<SuperAdminUsers />} />
        <Route path="roles"      element={<SuperAdminRoles />} />
        <Route path="reports"    element={<AdminReports />} />
        <Route path="settings"   element={<SuperAdminSettings />} />
      </Route>

      {/* ── FALLBACK ─────────────────────────────────────────── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
