import { useEffect, useState } from 'react';
import axios from 'axios';
import { config } from '../config/env';
import AdminRestaurantCard from '../components/AdminRestaurantCard';
import AdminRiderCard from '../components/AdminRiderCard';

const AdminPage = () => {
    const [restaurants, setRestaurants] = useState<any[]>([]);
    const [riders, setRiders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<'restaurant'|'rider'>('restaurant');

    const fetchData = async () => {
        try{
            const {data} = await axios.get(`${config.adminServiceUrl}/api/v1/admin/restaurant/pending`,{
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            })

            const riderResponse = await axios.get(`${config.adminServiceUrl}/api/v1/admin/rider/pending`,{
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            })

            setRiders(riderResponse.data.riders || []);
            setRestaurants(data.restaurants || []);
        }
        catch(err:any){
            console.log('error on fetching pending Restaurants/Riders: ',err);
        }
        finally{
            setLoading(false);
        }
    }

    useEffect(()=>{
        fetchData();
    },[])

    if(loading){
        return <div className='max-h-[60vh mx-auto text-center px-4 py-6'>
            <p className='text-sm text-gray-500'>pending restaurans and riders are fetching...</p>
        </div>
    }

  return (
    <div className='mx-auto max-w-4xl px-4 py-6 space-y-6'>
        <h2 className='text-2xl text-gray-600 font-bold'>Admin</h2>
        <div className='flex gap-1'>
            <button
                className={`flex-1 py-2 border-b cursor-pointer transition hover:bg-gray-50 ${tab==='restaurant' ? 'text-[#e23744] border-[#e23744]': ''}`}
                onClick={()=>setTab('restaurant')}
            >Restaurants</button>
            <button
                className={`flex-1 py-2 border-b cursor-pointer transition hover:bg-gray-50 ${tab==='rider' ? 'text-[#e23744] border-[#e23744]': ''}`}
                onClick={()=>setTab('rider')}
            >Riders</button>
        </div>

        {
            tab==='restaurant' &&  (
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                    {
                        restaurants.length==0 ?
                        <p className='text-sm text-gray-500'>No Pending Restaurant found</p> :
                        restaurants.map((restaurant)=>(
                            <AdminRestaurantCard
                                key={restaurant._id}
                                restaurant={restaurant}
                                onVerify={fetchData}
                            />
                        ))
                    }
                </div>
            )
        }

        {
            tab==='rider' &&  (
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                    {
                        riders.length==0 ?
                        <p className='text-sm text-gray-500'>No Pending Riders found</p> :
                        riders.map((rider)=>(
                            <AdminRiderCard
                                key={rider._id}
                                rider={rider}
                                onVerify={fetchData}
                            />
                        ))
                    }
                </div>
            )
        }
    </div>
  )
}

export default AdminPage