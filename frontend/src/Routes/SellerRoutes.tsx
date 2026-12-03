import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Account from '../seller/pages/Account/Profile'
import AddProduct from '../seller/pages/Products/AddProduct'
import Orders from '../seller/pages/Orders/Orders'
import Payment from '../seller/pages/Payment/Payment'
import Transaction from '../seller/pages/Payment/Transaction'
import Product from '../seller/pages/Products/Product'
import DemoDashboard from '../component/DemoDashboard'
const SellerRoutes = () => {
  return (
    <div>
      <Routes>
        <Route path="/" element={<DemoDashboard variant="seller" />} />
        <Route path='products' element={<Product/>} />
        <Route path='add-product' element={<AddProduct/>} />
        <Route path='orders' element={<Orders/>} />
        <Route path='payment' element={<Payment/>} />
        <Route path='transaction' element={<Transaction/>} />
        <Route path='account' element={<Account/>} />
      </Routes>
    </div>
  )
}

export default SellerRoutes
