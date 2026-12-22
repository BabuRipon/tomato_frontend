import { useState,  useEffect } from "react";
import axios from 'axios';
import { config } from "../config/env";
import toast from "react-hot-toast";

interface PropsTypes {
    orderId: string,
    onAccepted: () => void,
}

const RiderOrderRequest = ({orderId, onAccepted}: PropsTypes) => {
    const [accepting, setAccepting] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState(10);

    useEffect(()=>{
        const interval = setInterval(()=>{
            setSecondsLeft((prev)=>{
                if(prev<=1){
                    clearInterval(interval);
                    onAccepted();
                    return 0;
                }

                return prev-1;
            })
        },1000)

        return ()=>clearInterval(interval);
    },[onAccepted])

    const acceptOrder = async () => {
        try{
            setAccepting(true);

            const {data} = await axios.post(`${config.riderServiceUrl}/api/rider/accept/${orderId}`,{},{
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            })

            toast.success(data.message);
        }
        catch(error:any){
            toast.error(error.response.data.message);
        }
        finally{
            setAccepting(false);
            onAccepted();
        }
    }

    return (
        <div className="rounded-xl bg-white p-4 shadow-sm border border-green-300 space-y-3">
            <p className="text-center text-xs font-semibold text-red-600">
                Accept within: {secondsLeft}s
            </p>
            <p className="text-center text-xs font-semibold text-green-600">
                New Delivery Request
            </p>
            <p className="text-center text-xs font-semibold text-gray-600">
                Order ID: <span className="font-bold">{orderId.slice(-6)}</span>
            </p>
            <button
                disabled={accepting}
                onClick={acceptOrder}
                className="w-full text-sm rounded-lg py-2 text-white bg-green-600 font-semibold hover:bg-green-700 disabled:opacity-50"
            >
                {accepting ? 'Accepting': 'Accept Order'}
            </button>
        </div>
    )
}

export default RiderOrderRequest