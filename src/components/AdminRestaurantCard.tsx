import { useState } from "react"
import axios from 'axios';
import toast from "react-hot-toast";
import { config } from "../config/env";

interface PropsTypes {
    restaurant: any,
    onVerify: ()=>void,
}

const AdminRestaurantCard = ({restaurant, onVerify}:PropsTypes) => {
    const [updating, setUpdating] = useState(false);

    const verifyUpdate = async () => {
        try{
            setUpdating(true);
            const {data} = await axios.patch(`${config.adminServiceUrl}/api/v1/verify/restaurant/${restaurant._id}`,{},{
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            })

            onVerify();
            toast.success(data.message);
        }
        catch(error:any){
            console.log(error);
            toast.error(error.response.data.message);
        }
        finally{
            setUpdating(false);
        }
    }

    return (
    <div className="rounded-xl bg-white p-4 space-y-3 shadow-sm">
        <img
            src={restaurant.image}
            alt=""
            className="h-40 w-full object-cover"
        />
        <div className="space-y-1">
            <h3 className='text-sm text-gray-500'>{restaurant.name}</h3>
            <p className="text-sm text-gray-500">Phone: {restaurant.phone}</p>
            <p className="text-xs text-gray-400">Address: {restaurant.autoLocation.formattedAddress}</p>
        </div>
        <button
            disabled={updating}
            className="w-full px-2 py-1 rounded-lg bg-green-500 text-white transition cursor-pointer hover:bg-green-600 disabled:opacity-50"
            onClick={verifyUpdate}
        >Verify</button>
    </div>
  )
}

export default AdminRestaurantCard