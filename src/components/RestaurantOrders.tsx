import { useEffect, useRef, useState } from "react"
import { type IOrderTypes } from "../types";
import { useSocketRef } from "../context/SocketContext";
import audio from '../assets/newOrder_audio.mp3';
import axios from 'axios';
import { config } from "../config/env";
import OrderCard from "./OrderCard";

const ACTIVE_STATUSES = [
    "placed",
    "accepted",
    "preparing",
    "ready_for_ride",
    "rider_assigned",
    "picked_up",
]

const RestaurantOrders = ({restaurantId}:{restaurantId:string}) => {
    const [orders, setOrders]  = useState<IOrderTypes[]>([]);
    const [loading, setLoading] = useState(true);
    const [audioUnlocked, setAudioUnlocked] = useState(false);
    const [audioReady, setAudioReady] = useState(false);
    
    const {socketRef} = useSocketRef();
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(()=>{
      console.log("audio import value:", audio);
      console.log("type of audio:", typeof audio);
      const a = new Audio(audio)
      a.oncanplaythrough = () => {
        console.log("audio loaded complete");
        setAudioReady(true);
      }
      a.onerror = () => {
        console.log('failed to load audio.');
      }
      audioRef.current=a;
      audioRef.current.load()
    },[])

    const unlockAudio = () => {
      if(audioRef.current){
        audioRef.current!.play().then(()=>{
          audioRef.current!.pause();
          audioRef.current!.currentTime = 0;
          setAudioUnlocked(true);
          console.log('audio is unloacked now.')
        })
        .catch(err=>{
          console.log('failed to unlock audio: ',err)
        })
      }
    }

    const fetchOrders = async () => {
      try{
        const {data} = await axios.get(`${config.restaurantServiceUrl}/api/order/${restaurantId}`,{
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });
        setOrders(data.orders || []);
      }
      catch(err){
        console.log('error on fetching restaurant orders: ', err)
      }
      finally{
        setLoading(false);
      }
    }
    
    useEffect(()=>{
      fetchOrders();
    },[restaurantId])

    useEffect(()=>{ 
      if(!socketRef.current)return;
      console.log('new order recieve socket');
      const onNewOrder = () => {
        if(audioUnlocked && audioRef.current){
          audioRef.current.currentTime=0;
          console.log('audio unlocked and audio play order:new')
          audioRef.current.play().catch(err=>{
            console.log('audio play failed error: ',err);
          })
        }
        console.log('fetchOrder called on socket.on called order:new')
        fetchOrders();
      }
      console.log('controls come here order:new frontend');
      console.log('socketRef order:new:',socketRef);
      socketRef.current?.on('order:new', onNewOrder)

      return ()=>{
        socketRef.current?.off('order:new',onNewOrder);
      }
    },[socketRef.current, audioUnlocked])

    useEffect(()=>{
      if(!socketRef.current) return;

      const onUpdateOrder = () => {
        fetchOrders();
      }

      socketRef.current.on('order:rider_assigned', onUpdateOrder);

      return () => {
        socketRef.current?.off('order:rider_assigned', onUpdateOrder);
      }

    },[socketRef.current])

    if(loading){
      return (
        <div className="text-gray-500">loading orders...</div>
      )
    }

    const activeOrders = orders.filter(o=>ACTIVE_STATUSES.includes(o.status));
    const CompletedOrders = orders.filter(o=>!ACTIVE_STATUSES.includes(o.status));
    return (
    <div className="space-y-6">
      {!audioUnlocked && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔔</span>
            <div>
              <p className="font-medium text-blue-900">Enable Sound Notification</p>
              <p className="text-sm text-blue-700">Get notified when new order arrive</p>
            </div>
          </div>
          <button
            disabled={!audioReady}
            onClick={unlockAudio}
            className={
              `bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition
              ${!audioReady?'opacity-50 cursor-not-allowed':'cursor-pointer'}
              `
            }
          >
            Enable Sound
          </button>
        </div>
      )}
      {/* Active orders */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">Active Orders</h3>
        {
          activeOrders.length===0 ?
          <p className="text-sm text-gray-500">No active orders</p>:
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {
              activeOrders.map(order=>(
                <OrderCard
                  key={order._id}
                  order={order}
                  onStatusUpdate={fetchOrders}
                />
              ))
            }
          </div>
        }
      </div>

      {/* Completed orders */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">Completed Orders</h3>
        {
          CompletedOrders.length===0 ?
          <p className="text-sm text-gray-500">No active orders</p>:
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {
              CompletedOrders.map(order=>(
                <OrderCard
                  key={order._id}
                  order={order}
                  onStatusUpdate={fetchOrders}
                />
              ))
            }
          </div>
        }
      </div>
    </div>
  )
}

export default RestaurantOrders