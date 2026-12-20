import {type Dispatch, type SetStateAction} from 'react';

export interface IuserTypes {
    name: string,
    email:string,
    image?:string,
    role?:string,
    _id?:string,
}

export interface AppContextTypes {
    user: IuserTypes | null,
    loading: boolean,
    isAuth: boolean,
    setLoading: Dispatch<SetStateAction<boolean>>,
    setIsAuth: Dispatch<SetStateAction<boolean>>,
    setUser: Dispatch<SetStateAction<IuserTypes | null>>,
    location: LocationDataTypes | null,
    locationLoading: boolean,
    city: string,
    cart: IcartTypes[],
    subTotal: number,
    cartLength: number,
    fetchCart: () => Promise<void>
}

export interface LocationDataTypes {
    latitude: number;
    longitude: number;
    formattedAddress: string;
}

export interface IRestaurantTypes {
    _id: string;
    name: string;
    description?:string;
    image: string;
    ownerId: string;
    phone: number;
    isVerified: boolean;
    autoLocation: {
        type: "Point";
        coordinates: [number, number] // [longitude, latitude];
        formattedAddress: string;
    };
    isOpen: boolean;
    createdAt: Date;
    distance?:number | string;
    distanceKm?: number | string;
}

export interface IMenuItemTypes {
    _id: string,
    restaurantId: string,
    name: string,
    description: string,
    image?: string,
    price: number,
    isAvailable: boolean,
    createdAt: Date,
    updatedAt: Date
}

export interface IcartTypes {
    _id: string,
    userId: string,
    restaurantId: string | IRestaurantTypes,
    itemId: string | IMenuItemTypes,
    quantity: number,
    createdAt: Date,
    updatedAt: Date
}

export interface IOrderTypes {
    _id: string,
    userId: string,
    restaurantId: string,
    restaurantName: string,
    riderId ?: string | null,
    riderPhone: number | null,
    riderName: string|null,
    distance: number,
    riderAmount: number,
    items: {
        itemId: string,
        name: string,
        price: number,
        quantity: number
    }[],
    subtotal: number,
    deliveryFee: number,
    platformFee: number,
    totalAmount: number,
    addressId: string,
    deliveryAddress: {
        formattedAddress: string,
        mobile: number,
        latitude: number,
        longitude: number
    },
    status:
        |"placed"
        |"accepted"
        |"preparing"
        |"ready_for_ride"
        |"rider_assigned"
        |"picked_up"
        |"delivered"
        |"canceled"
    paymentMethod: "razorpay"|"stripe"
    paymentStatus: "pending"|"paid"|"failed"
    expiresAt: Date,
    createdAt: Date,
    updatedAt: Date
}

export interface IRiderTypes {
    _id: string,
    picture: string,
    phoneNumber: string,
    aadharNumber: string,
    drivingLicence: string,
    isVerified: boolean,
    isAvailable: boolean,
}
