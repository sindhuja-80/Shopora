import React from "react";
import { Routes, Route } from "react-router-dom";
import AddNewCouponForm from "../admin/Pages/Coupon/AddNewCouponForm";
import Coupon from "../admin/Pages/Coupon/Coupon";
import Deal from "../admin/Pages/HomePage/Deal";
import ElectronicTable from "../admin/Pages/HomePage/ElectronicTable";
import GridTable from "../admin/Pages/HomePage/GridTable";
import ShopByCategoryTable from "../admin/Pages/HomePage/ShopByCategoryTable";
import AdminAccount from "../admin/Pages/Dashboard/AdminAccount";
import AdminPhotoLessProducts from "../admin/Pages/Products/AdminPhotoLessProducts";
import SellerTable from "../admin/Pages/Sellers/SellerTable";
import AdminOverview from "../admin/Pages/Dashboard/AdminOverview";
import AdminAddProduct from "../admin/Pages/Products/AdminAddProduct";

const AdminRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<AdminOverview />} />
      <Route path="/sellers" element={<SellerTable />} />
      <Route path="/add-product" element={<AdminAddProduct />} />
      <Route path="/coupons" element={<Coupon />} />
      <Route path="/deals" element={<Deal />} />
      <Route path="/add-coupon" element={<AddNewCouponForm />} />
      <Route path="/account" element={<AdminAccount />} />
      <Route path="/products-without-photos" element={<AdminPhotoLessProducts />} />
      <Route path="/home-grid" element={<GridTable />} />
      <Route path="/shop-by-category" element={<ShopByCategoryTable />} />
      <Route path="/electronics-category" element={<ElectronicTable />} />
      
    </Routes>
  );
};

export default AdminRoutes;