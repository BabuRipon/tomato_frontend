import React, { useEffect, useState } from 'react'
import { useApplicationData } from '../context/ApplicationDataContext'
import { useSocketRef } from '../context/SocketContext';
import type { IRiderTypes } from '../types';
import axios from 'axios';
import { config } from '../config/env';
import toast from 'react-hot-toast';
import { BiUpload } from 'react-icons/bi';

const RiderDashboard = () => {
    const {user} = useApplicationData();
    const {socketRef} = useSocketRef();

    const [profile, setProfile] = useState<IRiderTypes|null>(null);
    const [loading, setLoading] = useState(true);
    const [toggling, setToggling] = useState(false);

    const fetchRiderProfile = async () => {
        try{
            const {data} = await axios.get(`${config.riderServiceUrl}/api/rider/myprofile`,{
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            })

            setProfile(data);
        }
        catch(error){
            console.log('error on fetching rider profile: ',error);
            setProfile(null);
        }
        finally{
            setLoading(false);
        }
    }

    useEffect(()=>{
        if(user?.role==='Rider'){
            fetchRiderProfile();
        }
        else{
            setLoading(false);
        }
    },[user])

    const toggleAvailibility = async ()=>{
            if(!navigator.geolocation){
                toast.error('Location access required.');
                return;
            }

            navigator.geolocation.getCurrentPosition(async (pos)=>{
                try{
                    setToggling(true);
                    const {latitude, longitude} = pos.coords;
                    const {data} = await axios.patch(`${config.riderServiceUrl}/api/rider/toggle`,{
                        isAvailable: !profile?.isAvailable,
                        latitude,
                        longitude
                    },{
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem('token')}`
                        }
                    })

                    toast.success(data.message);
                    fetchRiderProfile();
                }
                catch(error: any){
                    toast.error(error.response.data.message);
                    console.log('error: ', error.response.data.message);
                }
                finally{
                    setToggling(false);
                }
            })
    }

    const [phoneNumber, setPhoneNumber] = useState("");
    const [aadharNumber, setAadharNumber] = useState("");
    const [drivingLicence, setDrivingLicence] = useState("");
    const [image, setImage] = useState<File|null>(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        try{
            if(!image){
                toast.error('File is required.');
                return;
            }
            if(!navigator.geolocation){
                toast.error('Location access required.');
                return;
            }

            setSubmitting(true);
            navigator.geolocation.getCurrentPosition(async (pos)=>{
                const {latitude, longitude} = pos.coords;

                const formData = new FormData();
               
                formData.append('phoneNumber', phoneNumber);
                formData.append('aadharNumber', aadharNumber);
                formData.append('drivingLicence', drivingLicence);
                formData.append('file', image);
                formData.append('latitude', latitude.toString());
                formData.append('longitude', longitude.toString())
                
                const {data} = await axios.post(`${config.riderServiceUrl}/api/rider/new`,formData,{
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                })

                toast.success(data.message);
                fetchRiderProfile();
            })
        }
        catch(error: any){
            console.log('error: ', error.response.data.message);
            toast.error(error.response.data.message);
        }
        finally{
            setSubmitting(false);
        }
    }

    if(user?.role !== 'Rider'){
        return (
            <div className='min-h-[60vh] flex justify-center items-center text-gray-500'>
                You are not registered as a rider.
            </div>
        )
    }

    if(loading){
        return (
            <div className='min-h-[60vh] flex justify-center items-center text-gray-500'>
                Loading rider details...
            </div>
        )
    }

    if(!profile){
        return (
            <div className='min-h-screen bg-gray-50 px-4 py-5'>
                <div className='mx-auto max-w-lg rounded-lg bg-white shadow-sm p-5 space-y-5'>
                    <h1 className='text-xl font-semibold'>Add Your Profile</h1>
                    <input
                        type="text"
                        placeholder="Phone Number"
                        value={phoneNumber}
                        onChange={e=>setPhoneNumber(e.target.value)}
                        className='w-full px-4 py-2 text-sm rounded-lg outline-none border'
                    />
                    <input
                        type="text"
                        placeholder="Aadhar Number"
                        value={aadharNumber}
                        onChange={e=>setAadharNumber(e.target.value)}
                        className='w-full px-4 py-2 text-sm rounded-lg outline-none border'
                    />
                    <input
                        type="text"
                        placeholder="Driving Licence"
                        value={drivingLicence}
                        onChange={e=>setDrivingLicence(e.target.value)}
                        className='w-full px-4 py-2 text-sm rounded-lg outline-none border'
                    />
                   
                    <label
                        className='flex gap-3 p-5 rounded-lg border text-sm text-gray-600 cursor-pointer hover:bg-gray-50'
                    >
                        <BiUpload className='w-5 h-5 text-red-500'/>
                        {image ? image.name : 'Upload Reataurant Image'}
                        <input type='file' accept='image/*' hidden onChange={e=>setImage(e.target.files?.[0]||null)} />
                    </label>
                    
                    <button
                        className='w-full rounded-lg text-white bg-[#E23744] py-3'
                        disabled={submitting}
                        onClick={handleSubmit}
                    >
                        {submitting ? 'Submitting...' : 'Add Profile'}
                    </button>
                </div>
            </div>
        )
    }

  return (
    <div className='space-y-6'>
        <div className='max-w-md mx-auto px-4 py-6 space-y-1'>
            <img src={profile.picture} alt="" className='mx-auto h-24 w-24 object-cover rounded-full'/>
            <p className='text-center font-semibold'>{user?.name}</p>
            <p className='text-center text-sm'>{profile.phoneNumber}</p>
            <div className='flex justify-center item-center gap-3'>
                <span
                    className='px-2 py-1 text-xs rounded-full bg-green-100 text-green-600'
                >{profile.isVerified ? 'Verified': 'Pending'}</span>
                <span
                    className='px-2 py-1 text-xs rounded-full bg-green-100 text-green-600'
                >{profile.isAvailable ? 'Online': 'Offline'}</span>
            </div>
            <div className='text-blue-400'>
                <p>Please be within 500m radius of any restaurant (which we call a hotspot) before going online as a rider to receive orders.</p>
            </div>
            {
                profile.isVerified && (
                    <button
                        onClick={toggleAvailibility}
                        disabled={toggling}
                        className={
                            `rounded-lg w-full py-2 text-white font-semibold
                            ${toggling ? 'bg-gray-400' : profile.isAvailable ? 'bg-gray-600': 'bg-[#e23744]'}
                            `
                        }
                    >
                        {toggling ? 'Updating...' : profile.isAvailable ? 'Go Offline': 'Go Online'}
                    </button>
                )
            }
        </div>
    </div>
  )
}

export default RiderDashboard