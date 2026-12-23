import type { IOrderTypes } from "../types"
import {useState, useEffect} from 'react';
import {TileLayer, MapContainer, Marker, Popup, useMap,} from 'react-leaflet';
import L from "leaflet";
import 'leaflet-routing-machine';
import axios from 'axios';
import { config } from "../config/env";

import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';

declare module "leaflet" {
    namespace Routing {
        function control(option:any):any;
        function osrmv1(option?:any):any;
    }
}

const riderIcon = new L.DivIcon({
    html: '🛵',
    iconSize: [30, 30],
    className:''
})

const deliveryIcon = new L.DivIcon({
    html: '📦',
    iconSize: [30, 30],
    className:''
})

const Routing = ({
    from,
    to
}:{from: [number, number],to:[number, number]}) => {
    const map = useMap();

    useEffect(()=>{
        const control = L.Routing.control({
            waypoints: [L.latLng(from), L.latLng(to)],
            lineOptions: {
                styles: [{color: '#E23744', weight: 5}]
            },
            addWaypoints: false,
            draggableWaypoints: false,
            show: false,
            createMarker: ()=>null,
            router: L.Routing.osrmv1({
                serviceUrl: 'https://router.project-osrm.org/route/v1'
            })
        }).addTo(map);

        return () => {
            map.removeControl(control);
        }
    },[from, to, map])

    return null;
}

const FitBounds = ({ from, to }: { from: [number, number], to: [number, number] }) => {
    const map = useMap();

    useEffect(() => {
        const bounds = L.latLngBounds([from, to]);
        map.fitBounds(bounds, { padding: [50, 50] });
    }, [map]);

    return null;
}

interface PropsTypes {
    order: IOrderTypes,
}

export const RiderOrderMap = ({order}:PropsTypes) => {
    const [riderLocation, setRiderLocation] = useState<[number, number]|null>(null);

    useEffect(()=>{
        if(!navigator.geolocation)return;

        const fetchLocation = () => {
            navigator.geolocation.getCurrentPosition(async (pos)=>{
                const latitude = pos.coords.latitude;
                const longitude = pos.coords.longitude;
                setRiderLocation([latitude, longitude])

                await axios.post(`${config.realtimeServiceUrl}/api/v1/internal/emit`,{
                    event: 'rider:location',
                    room: `user:${order.userId}`,
                    payload: {latitude, longitude}
                },{
                    headers: {
                        'x-internal-key': import.meta.env.VITE_INTERNAL_SERVICE_KEY
                    }
                })
            },(error:any)=>{
                console.log('location error:',error);
            },{
                enableHighAccuracy: true,
                maximumAge: 5000,
                timeout: 10000
            })
        }

        fetchLocation();
        const interval = setInterval(fetchLocation,10000);

        return ()=>clearInterval(interval)
    },[order.userId])

    const deliveryLat = order.deliveryAddress?.latitude;
    const deliveryLng = order.deliveryAddress?.longitude;

    if (deliveryLat == null || deliveryLng == null) {
        return null;
    }

    const deliveryLocation: [number, number] = [deliveryLat, deliveryLng];
    if(!riderLocation){
        return <p className="text-sm text-gray-500">Map Loading...</p>
    }
  return (
    <div className="rounded-xl bg-white shadow-sm p-3">
        <MapContainer
            center={riderLocation ?? deliveryLocation}
            className="w-full h-87.5 rounded-lg"
            zoom={14}
        >
            <TileLayer
                attribution="&copy; OpenStreetMap"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker
                position={riderLocation}
                icon={riderIcon}
            >
                <Popup>You (Rider) </Popup>
            </Marker>
            <Marker
                position={deliveryLocation}
                icon={deliveryIcon}
            >
               <Popup>Delivery Location </Popup>
            </Marker>
            {riderLocation && <FitBounds from={riderLocation} to={deliveryLocation} />}
            <Routing from={riderLocation} to={deliveryLocation}/>
        </MapContainer>
    </div>
  )
}
