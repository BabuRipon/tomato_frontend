import axios from 'axios';
import { useApplicationData } from "../context/ApplicationDataContext";
import { config } from '../config/env';
import { useState } from 'react';
import type { IMenuItemTypes, IRestaurantTypes } from '../types';
import toast from 'react-hot-toast';
import { VscLoading } from 'react-icons/vsc';
import { BiMinus, BiPlus } from 'react-icons/bi';
import { useNavigate } from 'react-router-dom';
import { TbTrash } from 'react-icons/tb';

const Cart = () => {
  const {fetchCart, subTotal, cartLength, cart} = useApplicationData();
  const [loadingItemId, setLoadingItemId] = useState<string|null>(null);
  const [clearingCart, setClearingCart] = useState(false);

  const navigate = useNavigate();

  const increaseQuantity = async (itemId: string) => {
    try{
      setLoadingItemId(itemId);
      await axios.put(`${config.restaurantServiceUrl}/api/cart/inc`,{itemId},{
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      })
      await fetchCart();
    }
    catch(error){
      console.log(error);
      toast.error('error on increase quantity');
    }
    finally{
      setLoadingItemId(null);
    }
  }

  const decreaseQuantity = async (itemId: string) => {
    try{
      setLoadingItemId(itemId);
      await axios.put(`${config.restaurantServiceUrl}/api/cart/dec`,{itemId},{
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      })
      await fetchCart();
    }
    catch(error){
      console.log(error);
      toast.error('error on decrease quantity');
    }
    finally{
      setLoadingItemId(null);
    }
  }

  const clearCart = async () => {
    const confirm = window.confirm('Are you sure you want to clear cart.');
    if(!confirm) return;

    try{
      setClearingCart(true);
      await axios.delete(`${config.restaurantServiceUrl}/api/cart/clear`,{
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      })
      await fetchCart();
    }
    catch(error){
      console.log(error);
      toast.error('error on clearing cart');
    }
    finally{
      setClearingCart(false);
    }
  }

  if(!cart || cart.length === 0){
    return (
      <div className='min-h-[60vh] flex justify-center items-center'>
        <p className='text-gray-500 text-lg'>Your cart is empty</p>
      </div>
    )
  }

  const restaurant = cart[0].restaurantId as IRestaurantTypes ;
  const deliveryFee = subTotal < 250 ? 40 : 0;
  const platformFee = 7;
  const grandTotal = subTotal + deliveryFee + platformFee;

  return (
    <div className='max-w-5xl mx-auto px-x py-6 space-y-6'>
      <div className='shadow-sm rounded-xl p-4'>
        <h3 className='font-semibold text-xl '>{restaurant.name}</h3>
        <p className='text-sm text-gray-500'>{restaurant.autoLocation.formattedAddress}</p>
      </div>
      <div className='space-y-4'>
        {
          cart.map((cartItem) => {
            const item = cartItem.itemId as IMenuItemTypes;
            const isLoading = loadingItemId === item._id;
            return(
              <div
                key={item._id}
                className={`shadow-sm rounded-xl flex items-center p-4 gap-4`}
              >
                <img
                  src={item.image}
                  alt=""
                  className='h-20 w-20 object-cover'
                />
                <div className='flex-1'>
                  <h3 className='text-lg font-semibold'>{item.name}</h3>
                  <p className='text-sm text-gray-500'>₹{item.price}</p>
                </div>
                <div className='flex items-center gap-3'>
                  <button
                    className='p-1 rounded-full border hover:bg-gray-100 cursor-pointer disabled:opacity-50'
                    disabled={isLoading}
                    onClick={()=>decreaseQuantity(item._id)}
                  >
                    {
                      isLoading?
                      <VscLoading size={16} className='animate-spin'/> :
                      <BiMinus size={16}/>
                    }
                  </button>
                  <span className='font-medium'>{cartItem.quantity}</span>
                  <button
                    className='p-1 rounded-full border hover:bg-gray-100 cursor-pointer disabled:opacity-50'
                    disabled={isLoading}
                    onClick={()=>increaseQuantity(item._id)}
                  >
                    {
                      isLoading?
                      <VscLoading size={16} className='animate-spin'/> :
                      <BiPlus size={16}/>
                    }
                  </button>
                </div>
                <p className='w-20 text-right font-medium'>
                  ₹{item.price * cartItem.quantity}
                </p>
              </div>
            )
          })
        }
      </div>
      <div className='shadow-sm rounded-xl space-y-4 p-4'>
        <div className='flex justify-between text-sm'>
          <span>Total Items</span>
          <span>{cartLength}</span>
        </div>
        <div className='flex justify-between text-sm'>
          <span>Subtotal</span>
          <span>₹{subTotal}</span>
        </div>
        <div className='flex justify-between text-sm'>
          <span>Delevery Fee</span>
          <span>{deliveryFee===0 ? 'Free' : `₹${deliveryFee}`}</span>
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
        <button
          className={` font-semibold py-2 w-full mt-3 rounded-lg text-sm text-white bg-[#E23744] hover:bg-red-800 ${!restaurant.isOpen ? 'opacity-60 cursor-not-allowed':'cursor-pointer'}`}
          onClick={()=>navigate('/checkout')}
          disabled={!restaurant.isOpen}
        >
          {!restaurant.isOpen ? 'Restaurant is closed': 'Proceed to checkout'}
        </button>
        <button
          className={`flex items-center justify-center gap-3 cursor-pointer font-semibold py-2 w-full mt-3 rounded-lg text-sm text-white bg-[#232222] hover:bg-gray-900`}
          onClick={clearCart}
          disabled={clearingCart}
        >
          Clear Cart <TbTrash />
        </button>
      </div>
    </div>
  )
}

export default Cart