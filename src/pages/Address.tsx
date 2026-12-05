import { useEffect, useState, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import axios from "axios";
import toast from "react-hot-toast";
import L from "leaflet";
import { LuLocateFixed } from "react-icons/lu";
import { BiLoader, BiMinus, BiPlus, BiTrash } from "react-icons/bi";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

import { config } from "../config/env";

// Custom pin icon for the marker on map
// Without this, Leaflet shows broken image because Vite can't find default pin image
const customPinIcon = new L.Icon({
  // Main pin image
  iconUrl: markerIcon,
  // Sharper pin image for retina / high-resolution screens
  iconRetinaUrl: markerIcon2x,
  // Shadow image under the pin, makes it look real
  shadowUrl: markerShadow,
  iconSize: [25, 41], // width, height of pin - default Leaflet size
  iconAnchor: [12, 41], // point of pin that touches map - bottom tip
  popupAnchor: [1, -34], // where popup opens
  shadowSize: [41, 41], // size of shadow
});

interface Address {
  _id: string;
  formattedAddress: string;
  mobile: string;
  latitude: number;
  longitude: number;
}

// This component has no UI, it only listens for map clicks
// When user clicks anywhere on empty map, it saves that lat/lng
const LocationPicker = ({
  setLocation,
}: {
  setLocation: (lat: number, lng: number) => void;
}) => {
  useMapEvents({
    // Runs every time user clicks on map
    click(e) {
      // e.latlng has the latitude and longitude of clicked point
      // Send it up to parent so pin + address can update
      setLocation(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const ZoomButtons = () => {
  // Get the map instance to control zoom from buttons
  const map = useMap();
  // Ref to this div, so we can stop its clicks from reaching the map
  const ref = useRef<HTMLDivElement>(null); // why: to get the real div element

  useEffect(() => {
    // why: this is Leaflet's own function to stop map clicks
    // It stops click + double-click + scroll from going to map
    if (ref.current) {
      // Stop click on buttons from also counting as map click
      // Without this, clicking + / - would also move the pin
      L.DomEvent.disableClickPropagation(ref.current);
    }
  }, []);

  return (
    // Container for zoom buttons, placed on top of map
    <div ref={ref} className="absolute left-3 top-3 z-1000 flex flex-col overflow-hidden rounded-lg bg-white shadow">
      <button
        onClick={() => map.zoomIn()}
        className="flex h-9 w-9 items-center justify-center hover:bg-gray-100"
      >
        <BiPlus size={20} />
      </button>
      <div className="h-px bg-gray-200" />
      <button
        onClick={() => map.zoomOut()}
        className="flex h-9 w-9 items-center justify-center hover:bg-gray-100"
      >
        <BiMinus size={20} />
      </button>
    </div>
  );
};

const LocateMeButton = ({
  onLocate,
}: {
  onLocate: (lat: number, lng: number) => void;
}) => {
  const map = useMap();

  const ref = useRef<HTMLButtonElement>(null); // why: to get the real button element

  useEffect(() => {
    // why: this is Leaflet's own function to stop map clicks
    // It stops click + double-click + scroll from going to map
    if (ref.current) {
      L.DomEvent.disableClickPropagation(ref.current);
    }
  }, []);

  const locateUser = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation not supported in this browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        map.flyTo([latitude, longitude], 18, { animate: true });
        onLocate(latitude, longitude);
      },
      () => toast.error("Location permission denied"),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <button
      ref={ref}
      onClick={locateUser}
      className="absolute right-3 top-3 z-1000 flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-medium shadow hover:bg-gray-100"
    >
      <LuLocateFixed size={16} />
      Use my current location
    </button>
  );
};

const AddAddressPage  = () => {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const [mobile, setMobile] = useState("");
  const [formattedAddress, setFormattedAddress] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [fetchingAddress, setFetchingAddress] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchFormattedAddress = async (lat: number, lng: number) => {
    try {
      setFetchingAddress(true);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await res.json();
      setFormattedAddress(data.display_name || "");
    } catch(error){
      console.log('[fetchFormattedAddress]:',error)
      toast.error("Failed to fetch address");
    } finally {
      setFetchingAddress(false);
    }
  };

  const setLocation = (lat: number, lng: number) => {
    setLatitude(lat);
    setLongitude(lng);
    fetchFormattedAddress(lat, lng);
  };

  const fetchAddresses = async () => {
    try {
      const { data } = await axios.get(
        `${config.restaurantServiceUrl}/api/address/all`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setAddresses(data || []);
    } catch(error){
      console.log('[fetchAddresses]:',error)
      toast.error("Failed to load addresses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const addAddress = async () => {
    if (!mobile || mobile.length !== 10) {
      toast.error("Enter 10 digit mobile number");
      return;
    }
    if (!formattedAddress || latitude === null || longitude === null) {
      toast.error("Please select location on map");
      return;
    }

    try {
      setAdding(true);
      await axios.post(
        `${config.restaurantServiceUrl}/api/address/new`,
        { formattedAddress, mobile, latitude, longitude },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      toast.success("Address saved");
      setMobile("");
      setFormattedAddress("");
      setLatitude(null);
      setLongitude(null);
      fetchAddresses();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save");
    } finally {
      setAdding(false);
    }
  };

  // 🗑 Delete address
  const deleteAddress = async (id: string) => {
    if (!window.confirm("Delete this address?")) return;
    try {
      setDeletingId(id);
      await axios.post(`${config.restaurantServiceUrl}/api/address/${id}`, {}, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      toast.success("Address deleted");
      fetchAddresses();
    } catch(error){
      console.log('[deleteAddress]:',deleteAddress);
      toast.error("Failed to delete address");
    } finally {
      setDeletingId(null);
    }
  };

  return (
  <div className="mx-auto max-w-4xl space-y-4 px-4 py-6">
    <h1 className="text-2xl font-bold">Select Delivery Address</h1>

    {/* MAP */}
    <div className="relative h-100 w-full overflow-hidden rounded-lg border">
      <MapContainer
        center={[22.5726, 88.3639]}
        zoom={13}
        zoomControl={false}
        className="h-full w-full"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <LocationPicker setLocation={setLocation} />
        <LocateMeButton onLocate={setLocation} />
        <ZoomButtons />
        {latitude !== null && longitude !== null && (
          <Marker position={[latitude, longitude]} icon={customPinIcon} />
        )}
      </MapContainer>
    </div>

    {/* DELIVERY ADDRESS INPUT */}
    <div>
      <label className="mb-1 block text-sm font-medium">
        Delivery Address
      </label>
      <input
        type="text"
        placeholder="Click on map or use current location"
        value={formattedAddress}
        onChange={(e) => setFormattedAddress(e.target.value)}
        className="w-full rounded-lg border px-4 py-2"
      />
      {fetchingAddress && (
        <p className="mt-1 text-xs text-gray-500">Fetching address...</p>
      )}
    </div>

    {/* MOBILE INPUT */}
    <div>
      <label className="mb-1 block text-sm font-medium">Mobile Number</label>
      <input
        type="tel"
        inputMode="numeric"
        maxLength={10}
        placeholder="10 digit mobile number"
        value={mobile}
        onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
        className="w-full rounded-lg border px-4 py-2"
      />
    </div>

    {/* SAVE BUTTON */}
    <button
      disabled={adding}
      onClick={addAddress}
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E23744] px-4 py-3 text-white hover:bg-[#d32f3a] disabled:opacity-50"
    >
      {adding ? <BiLoader className="animate-spin" /> : <BiPlus />}
      Save Address
    </button>

    {/* SAVED ADDRESSES LIST */}
    <div className="space-y-3 pt-4">
      <h2 className="text-lg font-semibold">Saved Addresses</h2>
      {loading ? (
        <p className="text-sm text-gray-500">Loading...</p>
      ) : addresses.length === 0 ? (
        <p className="text-sm text-gray-500">No addresses saved</p>
      ) : (
        addresses.map((addr) => (
          <div
            key={addr._id}
            className="flex items-center justify-between rounded-lg
            border bg-white p-3"
          >
            <div>
              <p className="text-sm font-medium">{addr.formattedAddress}</p>
              <p className="text-xs text-gray-500">📞{addr.mobile}</p>
            </div>
            <button
              onClick={() => deleteAddress(addr._id)}
              disabled={deletingId === addr._id}
              className="rounded-lg p-2 text-red-500 hover:bg-red-500 disabled:opacity-50 cursor-pointer"
            >
              {deletingId === addr._id ? (
              <BiLoader size={16} className="animate-spin" />
              ) : (
              <BiTrash size={16} />
              )}
            </button>
          </div>
          ))
      )}
    </div>
  </div>
);
}

export default AddAddressPage;
