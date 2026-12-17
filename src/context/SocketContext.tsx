import { createContext, useContext, useEffect, useRef, type ReactNode, type RefObject } from "react";
import {io, Socket} from 'socket.io-client';
import { useApplicationData } from "./ApplicationDataContext";
import { config } from "../config/env";

interface SocketContextType {
    socketRef: RefObject<Socket|null>
}

const socketContext = createContext<SocketContextType|null>(null);

export const SocketContextProvider = ({children}:{children:ReactNode}) => {
    const {isAuth} = useApplicationData();

    const socketRef = useRef<Socket|null>(null);

    useEffect(()=>{
        if(!isAuth){
            socketRef.current?.disconnect();
            socketRef.current=null;
            return;
        }
        if(socketRef.current){
            return;
        }

        const socket = io(`${config.realtimeServiceUrl}`,{
            auth: {
                token: localStorage.getItem('token'),
            },
            transports: ['websocket']
        })

        socketRef.current = socket;

        socket.on('connect',()=>{
            console.log(`socket connect: ${socket.id}`);
        })

        socket.on('disconnect', ()=>{
            console.log(`socket disconnected`);
        })

        socket.on('connect_error', (error)=>{
            console.log(`socker error: ${error.message}`)
        })

        return ()=>{
            socket.disconnect();
            socketRef.current=null;
        }

    },[isAuth])

    return(
        <socketContext.Provider value={{socketRef}}>
            {children}
        </socketContext.Provider>
    )
}

export const useSocketRef = () => {
    const context = useContext(socketContext);
    if(!context){
        throw new Error('useSocket must be used inside SocketContextProvider')
    }

    return context;
};