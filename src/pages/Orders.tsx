import { useEffect, useState } from "react"
import { type IOrderTypes } from "../types"
import { useNavigate } from "react-router-dom";
import { useSocketRef } from "../context/SocketContext";
import axios from 'axios';
import { config } from "../config/env";
import OrderRow from "../components/OrderRow";

const ACTIVE_STATUSES = [
    "placed",
    "accepted",
    "preparing",
    "ready_for_ride",
    "rider_assigned",
    "picked_up",
]

const Orders = () => {
    const [orders, setOrders] = useState<IOrderTypes[]>([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const {socketRef} = useSocketRef();

    const fetchOrders = async(silent: boolean) => {
        try{
            // this check only for firstTime orders load onOrderUpdate this setLoading will not update so it solves the page blinking issue.
            if(!silent) setLoading(true);
            const {data} = await axios.get(`${config.restaurantServiceUrl}/api/order/my`,{
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            })
            setOrders(data.orders || []);
        }
        catch(error){
            console.log('failed to fetched orders:',error);
        }
        finally{
            setLoading(false);
        }
    }

    useEffect(()=>{
        fetchOrders(false);
    },[])

    useEffect(()=>{
        if(!socketRef.current)return;

        const onOrderUpdate = () => {
            fetchOrders(true);
        }
        socketRef.current.on('order:update',onOrderUpdate);
        socketRef.current.on('order:rider_assigned', onOrderUpdate);

        return ()=>{
            socketRef.current?.off('order:update',onOrderUpdate)
            socketRef.current?.off('order:rider_assigned', onOrderUpdate);
        }
    },[socketRef.current])

    if(loading) return (
        <div className="min-h-[60vh] flex justify-center items-center">
            <p className='text-lg text-gray-500'>Loading orders...</p>
        </div>
    )

    if(orders.length===0) return (
        <div className="min-h-[60vh] flex justify-center items-center">
            <p className='text-lg text-gray-500'>No orders yet</p>
        </div>
    )

    const activeOrders = orders.filter(o=>ACTIVE_STATUSES.includes(o.status));
    const CompletedOrders = orders.filter(o=>!ACTIVE_STATUSES.includes(o.status));
  return (
    <div className="mx-auto px-4 py-6 max-w-4xl space-y-6">
        <h1 className="font-bold text-2xl">My Orders</h1>

        <div className="space-y-3">
            <h2 className="text-lg font-semibold">Active Orders</h2>
            {
                activeOrders.length===0 ? 
                <p>No Active Orders</p> :
                activeOrders.map((order)=>(
                    <OrderRow
                        key={order._id}
                        onClick={()=>navigate(`/order/${order._id}`)}
                        order={order}
                    />
                ))
            }
        </div>

        <div className="space-y-3">
            <h2 className="text-lg font-semibold">Completed Orders</h2>
            {
                activeOrders.length===0 ? 
                <p>No Completed Orders</p> :
                CompletedOrders.map((order)=>(
                    <OrderRow
                        key={order._id}
                        onClick={()=>navigate(`/order/${order._id}`)}
                        order={order}
                    />
                ))
            }
        </div>
    </div>
  )
}

export default Orders