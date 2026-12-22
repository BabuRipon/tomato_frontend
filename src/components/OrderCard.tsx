import { useEffect, useState } from "react";
import { type IOrderTypes } from "../types"
import { ORDER_ACTIONS } from "../utils/orderFlow";
import axios from 'axios';
import { config } from "../config/env";
import toast from "react-hot-toast";

interface PropsTypes {
    order: IOrderTypes,
    onStatusUpdate: () => void
}

const colorOnStatus = (status: string) => {
    switch(status) {
        case 'placed':
            return 'bg-yellow-100 text-yellow-700';
        case 'accepted':
            return 'bg-orange-100 text-orange-700';
        case 'preparing':
            return 'bg-blue-100 text-blue-700';
        case 'ready_for_ride':
            return 'bg-indigo-100 text-indigo-700';
        case 'picked_up':
            return 'bg-purple-100 text-purple-700';
        case 'delivered':
            return 'bg-green-100 text-green-700';
        default:
            return 'bg-gray-100 text-gray-700';
    }
}

const OrderCard = ({order, onStatusUpdate}:PropsTypes) => {
    const [loading, setLoading] = useState(false);
    const [retryVisible, setRetryVisible] = useState(false);

    const actions = ORDER_ACTIONS[order.status] || [];

    const updateStatus = async (status: string) => {
        try{
            setLoading(true);
            setRetryVisible(false);
            
            await axios.put(`${config.restaurantServiceUrl}/api/order/${order._id}`,{
                status
            },{
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            })

            toast.success('order status updated successfully')
            onStatusUpdate();
        }
        catch(error: any){
            console.log(`error on updating status: ${error.response.data.message}`);
            toast.error('failed to update status');
        }
        finally{
            setLoading(false);
        }
    }

    useEffect(()=>{
        if(order.status !== 'ready_for_ride'){
            setRetryVisible(false);
            return;
        }

        const timer = setTimeout(()=>{
            setRetryVisible(true);
        },10000)

        return ()=>clearTimeout(timer);
    },[order.status])


    return (
        <div className="rounded-xl bg-white p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Order #{order._id.slice(-6)}</p>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${colorOnStatus(order.status)}`}>{order.status.replaceAll('_',' ')}</span>
            </div>
            <div className="text-sm text-gray-600 space-y-1">
                {
                    order.items.map((item,i)=>(
                        <p key={i}>{item.name} x {item.quantity}</p>
                    ))
                }
            </div>
            <div className='flex jsutify-between text-sm font-medium'>
                <span>Total</span>
                <span>{order.totalAmount}</span>
            </div>
            <p className="text-xs text-gray-400">
                Payment: {order.paymentStatus}
            </p>

            {
                order.paymentStatus === 'paid' && actions.length!==0 && (
                    <div className="flex flex-wrap pt-2 gap-2">
                        {
                            actions.map((status,i)=>(
                                <button
                                    key={i}
                                    onClick={()=>updateStatus(status)}
                                    disabled={loading}
                                    className="rounded-lg px-2 py-1 text-xs text-white bg-[#e23744] hover:bg-[#d32f3a] disabled:opacity-50"
                                >
                                    Mark as {status.replaceAll('_',' ')}
                                </button>
                            ))
                        }
                    </div>
                )
            }
            {
                order.status==='ready_for_ride' && retryVisible && (
                    <div className="pt-2">
                        <button
                            className="w-full rounded-lg border border-[#23744] py-2 text-xs font-semibold text-[#e23744] hover:bg-red-50 disabled:opacity-50"
                            onClick={()=>updateStatus('ready_for_ride')}
                        >
                            Retry Ready For Ride
                        </button>
                    </div>
                )
            }
        </div>
    )
}

export default OrderCard