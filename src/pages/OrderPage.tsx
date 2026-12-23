import { useParams } from "react-router-dom";
import { useSocketRef } from "../context/SocketContext";
import { useEffect, useState } from "react";
import type { IOrderTypes } from "../types";
import { config } from "../config/env";
import axios from 'axios';
import UserOrderMap from "../components/UserOrderMap";

const OrderPage = () => {
    const {id} = useParams();
    const {socketRef} = useSocketRef();
    const [order, setOrder] = useState<IOrderTypes | null>(null);
    const [loading, setLoading] = useState(true);
    const [riderLocation, setRiderLocation] = useState<[number, number]|null>(null)

    const fetchOrder = async () => {
        try{
            const {data} = await axios.get(`${config.restaurantServiceUrl}/api/order/single/${id}`,{
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            })

            setOrder(data);
        }
        catch(error){
            console.log('error on fetch order of id:',id);
        }
        finally{
            setLoading(false);
        }
    }

    useEffect(()=>{
        fetchOrder();
    },[id])

    useEffect(()=>{
        if(!socketRef.current) return;

        const onOrderUpdate = () => {
            fetchOrder();
        };

        socketRef.current.on('order:update', onOrderUpdate);
        socketRef.current.on('order:rider_assigned', onOrderUpdate);

        return ()=>{
            socketRef.current?.off('order:update', onOrderUpdate);
            socketRef.current?.off('order:rider_assigned', onOrderUpdate);
        }
    },[socketRef.current])

    useEffect(()=>{
        if(!socketRef.current || !id) return;
        socketRef.current.emit('join',`user:${id}`);

        return ()=>{
            socketRef.current?.emit('leave',`user:${id}`);
        }
    },[socketRef.current, id])

    useEffect(()=>{
        if(!socketRef.current) return;

        const onRiderLocation = ({latitude, longitude}:any)=>{
            console.log(`rider location latitude:${latitude} longitude:${longitude}`);
            setRiderLocation([latitude, longitude]);
        }

        socketRef.current.on('rider:location', onRiderLocation);

        return ()=>{
            socketRef.current?.off('rider:location', onRiderLocation);
        }
    },[socketRef.current])

    if(loading){
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <p className="text-gray-500 text-sm">Loading order...</p>
            </div>
        )
    }

    if(!order){
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <p className="text-gray-500 text-sm">No order found with this id.</p>
            </div>
        )
    }


  return (
    <div className="mx-auto px-4 py-6 max-w-3xl space-y-6">
        <h1 className="text-xl font-bold">Order #{order._id.slice(-6)}</h1>
        <div className="rounded-lg bg-blue p-3 text-sm font-medium">
            status: <span className="capitalize">{order.status.replaceAll('_',' ')}</span>
        </div>
        <div className="rounded-xl bg-white p-4 shadow-sm space-y-2">
            <h2 className="font-semibold">Items</h2>
            {
                order.items.map((item,i)=>(
                    <div key={i} className="flex items-center justify-between text-sm">
                        <span>{item.name} x {item.quantity}</span>
                        <span>₹{item.price*item.quantity}</span>
                    </div>
                ))
            }
        </div>
        <div className="rounded-xl bg-white p-4 space-y-1 shadow-sm">
            <h2 className="font-semibold">Delivery Address</h2>
            <p className="text-sm text-gray-500">{order.deliveryAddress.formattedAddress}</p>
            <p className="text-sm text-gray-500">Mobile: {order.deliveryAddress.mobile}</p>
        </div>

        <div className="rounded-xl bg-white p-4 shadow-sm space-y-2">
            <div className="flex justify-between text-sm">
                <span>SubTotal</span>
                <span>{order.subtotal}</span>
            </div>
            <div className="flex justify-between text-sm">
                <span>Delivery Fee</span>
                <span>{order.deliveryFee}</span>
            </div>
            <div className="flex justify-between text-sm">
                <span>Platform Fee</span>
                <span>{order.platformFee}</span>
            </div>
            <div className="flex justify-between text-sm">
                <span>Total</span>
                <span>{order.totalAmount}</span>
            </div>

            <p className="text-xs text-gray-500">payment Method: {order.paymentMethod}</p>
            <p className="text-xs text-gray-500">payment Status: {order.paymentStatus}</p>
        </div>
        {
            ((order.status==='rider_assigned' || order.status==='picked_up') && riderLocation )?
            (
                <UserOrderMap
                    riderLocation = {riderLocation}
                    deliveryLocation = {[
                        order.deliveryAddress.latitude!,
                        order.deliveryAddress.longitude!
                    ]}
                />
            ) : 
            (<div>
                waiting for rider location
            </div>)
        }
    </div>
  )
}

export default OrderPage