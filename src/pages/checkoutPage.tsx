import React, { useEffect, useState } from 'react'
import axios from 'axios';
import { useApplicationData } from '../context/ApplicationDataContext'
import { config } from '../config/env';
import { useNavigate } from 'react-router-dom';
import type { IcartTypes, IMenuItemTypes, IRestaurantTypes } from '../types';
import toast from 'react-hot-toast';
import { BiCreditCard, BiLoader } from 'react-icons/bi';

interface Address {
  _id: string,
  formattedAddress: string,
  mobile: number
}
const CheckoutPage = () => {
  const {subTotal, cart, cartLength:quantity} = useApplicationData();
  const [address, setAddress] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string|null>(null)
  const [loadingAddress, setLoadingAddress] = useState(true);
  const [loadingRazorpay, setLoadingRazorpay]= useState(false);
  const [loadingStripe, setLoadingStripe]= useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);

  const navigate = useNavigate();

  useEffect(()=>{
    const fetchAddress = async () => {
      if(!cart || cart.length===0){
        setLoadingAddress(false);
        return;
      }
      try{
        const {data} = await axios.get(`${config.restaurantServiceUrl}/api/address/all`,{
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });
        setAddress(data || [])
      }
      catch(error){
        console.log('fetching Addresses error: ',error);
      }
      finally{
        setLoadingAddress(false);
      }
    }
    fetchAddress();
  },[cart])


  if(!cart || cart.length===0){
    return(
      <div className='flex min-h-[60vh] justify-center items-center'>
        <p className='text-lg text-gray-500'>Your cart is empty.</p>
      </div>
    )
  }

  const restaurant = cart[0].restaurantId as IRestaurantTypes;
  const deliveryFee = subTotal < 250 ? 40 : 0;
  const platformFee = 7;
  const grandTotal = subTotal + deliveryFee + platformFee;

  const createOrder = async (paymentMethod: 'razorpay' | 'stripe') => {
    if(!selectedAddressId) return null;
    setCreatingOrder(true);
    try{
      const {data} = await axios.post(`${config.restaurantServiceUrl}/api/order/new`,{
        paymentMethod,
        addressId: selectedAddressId
      },{
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      })
      return data;
    }
    catch(error){
      console.log('error on creating order: ', error);
      toast.error('Failed to create order.')
    }
    finally{
      setCreatingOrder(false);
    }
  }

  const payWithRazorpay = async () => {
    try{
      setLoadingRazorpay(true);
      const order = await createOrder('razorpay');
      if(!order)return;
      const {orderId, amount} = order;
      
      const {data} = await axios.post(`${config.utilServiceUrl}/api/payment/create`,{
        orderId
      })

      const {razorpayOrderId, key} = data;
      console.log('create order: ',data);
      const options = {
        key: key,
        amount: amount*100,
        currency: 'INR',
        name: "tomato",
        description: 'food order payment',
        order_id: razorpayOrderId,
        theme: {
          color: "#E23744",
        },
        handler: async (response:any) => {
          console.log('handler:',response);
          try{
            await axios.post(`${config.utilServiceUrl}/api/payment/verify`,{
              razorpay_order_id: response.razorpay_order_id, 
              razorpay_payment_id: response.razorpay_payment_id, 
              razorpay_signature: response.razorpay_signature, 
              orderId
            })
            toast.success('payment successfull 🎉');
            navigate(`/paymentsuccess/${response.razorpay_payment_id}`);
          }
          catch(error){
            console.log('payment verification failed: ',error);
            toast.error('payment verification failed');
          }
        }
      }

      const razorpay = new (window as any).Razorpay(options);
      razorpay.open();
    }
    catch(error){
      console.log('payment failed :',error);
      toast.error('payment failed please refresh page.')
    }
    finally{
      setLoadingRazorpay(false);
    }
  }

  const payWithStripe = async () => {
    try{
      setLoadingStripe(true);
      const order = await createOrder('stripe');
      if(!order)return;
      const {orderId}=order;
      const {data} = await axios.post(`${config.utilServiceUrl}/api/payment/stripe/create`,{
        orderId
      })
      if(!data.url){
        toast.error('failed to create stripe payment session');
        return;
      }
      window.location.href = data.url;
    }
    catch(error){
      console.log('payment failed: ',error);
      toast.error('payment failed please refresh page.')
    }
    finally{
      setLoadingStripe(false);
    }
  }

  return (
    <div className='mx-auto max-w-4xl px-4 py-6 space-y-6'>
      <h1 className='text-2xl font-bold'>Checkout</h1>

      <div className='rounded-xl bg-white shadow-sm p-4 '>
        <h2 className='text-lg font-semibold'>{restaurant.name}</h2>
        <p className='text-sm text-gray-500'>{restaurant.autoLocation.formattedAddress}</p>
      </div>

      <div className='rounded-xl bg-white p-4 shadow-sm space-y-3'>
        <h3 className='font-semibold'>Delivery Addresses</h3>

        {
          loadingAddress ? <p className='text-sm text-gray-500'>Loading address...</p> :
          address.length === 0 ?
          <p className='text-sm text-gray-500'>No address found. please add one.</p> :
          address.map(add=>(
            <label
              key={add._id}
              className={`rounded-lg border p-3 cursor-pointer flex gap-3 transition
                ${selectedAddressId===add._id ? "border-[#E23744] bg-red-50" : "hover:bg-gray-50"}`
              }
            >
              <input 
                type="radio"
                checked={selectedAddressId===add._id}
                onChange={()=>setSelectedAddressId(add._id)}
                className='accent-[#e23744]'
              />
              <div>
                <p className='text-sm font-medium'>{add.formattedAddress}</p>
                <p className='text-xs text-gray-500'>{add.mobile}</p>
              </div>
            </label>
          ))
        }
      </div>

      <div className='rounded-xl bg-white p-4 shadow-sm space-y-4'>
        <h3 className='font-semibold'>Order Summary</h3>
        {
          cart.map((cartItem:IcartTypes)=>{
            const item = cartItem.itemId as IMenuItemTypes;

            return (
            <div className='flex justify-between items-center text-sm' key={cartItem._id}>
              <span>{item.name} x {cartItem.quantity}</span>
              <span>₹{item.price * cartItem.quantity}</span>
            </div>
          )})
        }
        <hr/>
        <div className='flex justify-between text-sm'>
          <span>Item({quantity})</span>
          <span>₹{subTotal}</span>
        </div>
        <div className='flex justify-between text-sm'>
          <span>Delivery Fee</span>
          <span>{deliveryFee !== 0 ? `₹${deliveryFee}`: 'Free'}</span>
        </div>
        <div className='flex justify-between text-sm'>
          <span>Platform Fee</span>
          <span>₹{platformFee}</span>
        </div>

        {
          subTotal < 250 &&
          <p className='text-sm text-gray-500'>Add ₹{250-subTotal} to get the delivery free</p>
        }

        <div className='flex justify-between text-base border-t pt-2'>
          <span>Grand Total</span>
          <span>₹{grandTotal}</span>
        </div>
      </div>

      <div className='rounded-xl p-4 space-y-3 shadow-sm'>
        <h3 className='font-semibold'>Payment Method</h3>
        <button
          disabled={!selectedAddressId || creatingOrder || loadingRazorpay}
          onClick={payWithRazorpay}
          className='w-full flex items-center justify-center gap-2 rounded-lg bg-[#2d7ff9] py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50'
        >
          {
            loadingRazorpay ?
            <BiLoader size={18} className='animate-spin' /> :
            <BiCreditCard size={18}/>
          }
          Pay With Razorpay
        </button>

        <button
          disabled={!selectedAddressId || creatingOrder || loadingStripe}
          onClick={payWithStripe}
          className='w-full flex items-center justify-center gap-2 rounded-lg bg-black py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50'
        >
          {
            loadingStripe ?
            <BiLoader size={18} className='animate-spin' /> :
            <BiCreditCard size={18}/>
          }
          Pay With Stripe
        </button>
      </div>
    </div>
  )
}

export default CheckoutPage;
