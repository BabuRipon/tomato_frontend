import toast from "react-hot-toast";
import { config } from "../config/env"
import type { IOrderTypes } from "../types";
import axios from 'axios';

interface PropsTypes {
    order: IOrderTypes | null,
    onStatusUpdate: ()=>void,
}

const RiderCurrentOrder = ({order, onStatusUpdate}:PropsTypes) => {
    
    const updateStatus = async () => {
        try{
            const {data} = await axios.put(`${config.riderServiceUrl}/api/rider/order/update/${order?._id}`,{},{
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            })

            toast.success(data.message);
            onStatusUpdate();
        }
        catch(error: any){
            console.log(error.response.data.message);
        }
    }

    return (
    <div
        className="rounded-xl p-4 shadow-sm space-y-4 bg-white"
    >
        <h1 className="text-gray-800 font-semibold">Current Order</h1>
        <div className="text-gray-600 space-y-1 text-sm">
            <p><b>Pick Up: </b>{order?.restaurantName}</p>
            <p><b>Drop Location:  </b>{order?.deliveryAddress.formattedAddress}</p>
            <p><b>Total:  </b>₹{order?.totalAmount}</p>
            <p><b>Your Earning:  </b>₹{order?.riderAmount}</p>
            <p>
                <b>Status:  </b>
                <span className="capitalized text-blue-600">{order?.status.replaceAll('_',' ')}</span>
            </p>
        </div>
        {
            order?.deliveryAddress.mobile && (
                <div className="flex justify-between items-center rounded-lg p-3 border">
                    <div className="text-sm">
                        <p className="text-gray-500">Customer Mobile</p>
                        <p className="font-semibold">{order.deliveryAddress.mobile}</p>
                    </div>
                    <a
                        href={`tel:${order.deliveryAddress.mobile}`}
                        className="bg-blue-600 hover:bg-blue-700 px-4 py-2 text-white rounded-lg text-sm font-semibold"
                    >Call</a>
                </div>
            )
        }

        <div className="space-y-2">
            {
                order?.status === 'rider_assigned' && (
                    <button
                        onClick={()=>updateStatus()}
                        className="w-full bg-yellow-500 hover:bg-yellow-600 px-4 py-2 rounded-lg text-white font-semibold"
                    >Reached Restaurant</button>
                )
            }
            {
                order?.status === 'picked_up' && (
                    <button
                        onClick={()=>updateStatus()}
                        className="w-full bg-yellow-500 hover:bg-yellow-600 px-4 py-2 rounded-lg text-white font-semibold"
                    >Mark as delivered</button>
                )
            }
        </div>
    </div>
    )
}

export default RiderCurrentOrder