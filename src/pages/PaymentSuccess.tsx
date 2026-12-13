import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom"
import { useApplicationData } from "../context/ApplicationDataContext";
import { BiCheckCircle } from "react-icons/bi";
import { BsArrowRight } from "react-icons/bs";

const PaymentSuccess = () => {
    const {paymentId} = useParams<{paymentId: string}>();
    const {fetchCart} = useApplicationData();
    const navigate = useNavigate();

    useEffect(()=>{
        fetchCart();
    },[])
    return (
        <div className="min-h-[70vh] px-4 flex justify-center items-center">
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-sm space-y-4 text-center">
                <BiCheckCircle size={63} className="text-green-500 mx-auto"/>
                <h1 className="text-2xl font-bold text-gray-800">Payment Successful</h1>
                <p className="text-sm text-gray-500">Your order has been placed successfully 🎉.</p>
                {
                    paymentId && <div className="rounded-lg bg-gray-50">
                        <span className="text-gray-500">PaymentId:</span>
                        <p className="font-mono break-all text-gray-500">{paymentId}</p>
                    </div>
                }
                <div className="space-y-2 pt-2">
                    <button
                        className="flex justify-center items-center w-full gap-2 rounded-lg bg-[#e23744] py-3 text-sm text-white font-semibold cursor-pointer"
                        onClick={()=>navigate('/')}
                    >Order More <BsArrowRight size={26} /></button>
                    <button
                        className="flex justify-center items-center w-full gap-2 rounded-lg bg-[#e23744] py-3 text-sm text-white font-semibold cursor-pointer"
                        onClick={()=>navigate('/orders')}
                    >Your Orders<BsArrowRight size={26} /></button>
                </div>
            </div>
        </div>
    )
}

export default PaymentSuccess