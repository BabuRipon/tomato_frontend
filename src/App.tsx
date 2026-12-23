import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import Home from "./pages/Home"
import Login from "./pages/Login"

import PublicRouteComponent from "./components/PublicRouteComponent"
import PrivateRouteComponent from "./components/PrivateRouteComponent"
import SelectRoleComponent from './pages/SelectRoleComponent';
import Navbar from './components/Navbar'
import Account from "./pages/Account"
import Restaurant from "./pages/Restaurant"
import { useApplicationData } from "./context/ApplicationDataContext"
import RestaurantPage from "./pages/RestaurantPage"
import Cart from "./pages/Cart"
import AddAddressPage from "./pages/Address"
import CheckoutPage from "./pages/checkoutPage";
import PaymentSuccess from "./pages/PaymentSuccess"
import StripeSuccess from './pages/StripeSuccess';
import Orders from "./pages/Orders"
import OrderPage from "./pages/OrderPage";
import RiderDashboard from "./pages/RiderDashboard"
import AdminPage from "./pages/AdminPage"


const App = () => {
  const { user, loading } = useApplicationData();

  if(loading){
    return (
      <div className="max-h-[60vh] flex justify-center py-6">
        <p className="text-lg text-gray-500">Loading...</p>
      </div>
    )
  }

  if(user?.role === 'Seller'){
    return <Restaurant />
  }

  if(user?.role==='Rider'){
    return <RiderDashboard />
  }

  if(user?.role==='Admin'){
    return <AdminPage />
  }

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route element={<PrivateRouteComponent />}>
          <Route path='/' element={<Home />} />
          <Route path='/restaurant/:id' element={<RestaurantPage />} />
          <Route path='/select-role' element={<SelectRoleComponent />} />
          <Route path="/account" element={<Account />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/address" element={<AddAddressPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/paymentsuccess/:paymentId" element={<PaymentSuccess />} />
          <Route path="/paymentsuccess-stripe" element={<StripeSuccess />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/order/:id" element={<OrderPage />} />
        </Route>
        <Route element={<PublicRouteComponent />}>
          <Route path="/login" element={<Login />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App