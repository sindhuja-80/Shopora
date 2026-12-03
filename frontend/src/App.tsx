import { ThemeProvider } from "@mui/material";
import Navbar from "./customer/components/Navbar/Navbar";
import './index.css'
import customeTheme from "./Theme/customeTheme";
import Home from "./customer/pages/Home/Home";
import Product from "./customer/pages/Product/Product";
import ProductDetails from "./customer/pages/ProductDetails/ProductDetails";
import Review from "./customer/pages/Review/Review";
import Cart from "./customer/pages/Cart/Cart";
import Checkout from "./customer/pages/Checkout/Checkout";
import PaymentSuccess from "./customer/pages/Checkout/PaymentSuccess";
import Account from "./customer/pages/Account/Account";
import { Route, Routes } from "react-router-dom";
import Wishlist from "./customer/pages/Wishlist/Wishlist";
import BecomeSeller from "./customer/pages/Become Seller/BecomeSeller";
import SellerDashboard from "./seller/pages/SellerDashboard/SellerDashboard";
import AdminDashboard from "./admin/Pages/Dashboard/AdminDashboard";
import RequireSellerAuth from "./Routes/RequireSellerAuth";
import RequireAdminAuth from "./Routes/RequireAdminAuth";
import AdminLogin from "./customer/pages/Account/AdminLogin";
import ChatAssistant from "./customer/components/ChatAssistant/ChatAssistant";
function App() {
  return (
    <ThemeProvider theme={customeTheme}>
      <div>
        <Navbar />
        <ChatAssistant />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products/:categoryId" element={<Product />} />
          <Route path="/reviews/:productId" element={<Review />} />
          <Route
            path="/product-details/:categoryId/:name/:productId"
            element={<ProductDetails />}
          />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/account/*" element={<Account />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/become-seller" element={<BecomeSeller />} />
          <Route
            path="/seller/*"
            element={
              <RequireSellerAuth>
                <SellerDashboard />
              </RequireSellerAuth>
            }
          />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/*"
            element={
              <RequireAdminAuth>
                <AdminDashboard />
              </RequireAdminAuth>
            }
          />
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
    </ThemeProvider>
  );
}

export default App;
