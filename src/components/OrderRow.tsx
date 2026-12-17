import React from 'react'
import type { IOrderTypes } from '../types'

interface PropsTypes {
    order: IOrderTypes,
    onClick: () => void
}

const colorOnStatus = (status: string) => {
    switch(status) {
        case 'placed':
            return 'bg-yellow-100 text-yellow-700';
        case 'accepted':
            return 'bg-orange-100 text-orange-700';
        case 'preparing':
            return 'bg-blue-100 text-blue-700';
        case 'ready_for_ride':
            return 'bg-indigo-100 text-indigo-700';
        case 'picked_up':
            return 'bg-purple-100 text-purple-700';
        case 'delivered':
            return 'bg-green-100 text-green-700';
        default:
            return 'bg-gray-100 text-gray-700';
    }
}

const OrderRow = ({order, onClick}:PropsTypes) => {
  return (
    <div
        onClick={onClick}
        className='rounded-xl cursor-pointer bg-white p-4 shadow-sm hover:bg-gray-50'
    >
        <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Order #{order._id.slice(-6)}</p>
            <span className={`rounded-full px-3 py-1 text-xs font-medium ${colorOnStatus(order.status)}`}>{order.status.replaceAll('_',' ')}</span>
        </div>

        <div className='mt-2 text-sm text-gray-600'>
            {
                order.items.map((item, i)=>(
                    <span key={i}>
                        {item.name} x {item.quantity}
                        {i<order.items.length -1 ? ', ':''}
                    </span>
                ))
            }
        </div>

        <div className='text-sm mt-2 flex justify-between font-medium'>
            <span>Total</span>
            <span>{order.totalAmount}</span>
        </div>
    </div>
  )
}

export default OrderRow