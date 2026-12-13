import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { config } from '../config/env';
import toast from 'react-hot-toast';
import { BsArrowRight } from 'react-icons/bs';
import { BiCheckCircle } from 'react-icons/bi';

const StripeSuccess = () => {
  const [searchParams] = useSearchParams();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const verify = async () => {
      const sessionId = searchParams.get('session_id');
      if (!sessionId) {
        toast.error('No session found');
        navigate('/');
        return;
      }

      setSessionId(sessionId);

      try {
        await axios.post(`${config.utilServiceUrl}/api/payment/stripe/verify`, {
          sessionId,
        });
        toast.success('payment successful 🎉');
      } catch (error) {
        console.log('stripe verify failed:', error);
        toast.error('payment verification failed');
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, []);

  if (loading) return <p className='text-center mt-20'>Verifying payment...</p>;

  return (
    <div className="min-h-[70vh] px-4 flex justify-center items-center">
      <div className='w-full max-w-md p-6 text-center space-y-4 rounded-2xl shadow-sm'>
        <BiCheckCircle size={63} className="text-green-500 mx-auto"/>
        <h1 className='text-2xl font-bold'>Payment Successful 🎉</h1>
        <p className='text-sm text-gray-500'>Your food order is confirmed.</p>
        {
          sessionId && 
          <div className="rounded-lg bg-gray-50">
            <span className="text-gray-500">SessionId:</span>
            <p className="font-mono break-all text-gray-500">{sessionId}</p>
          </div>
        }
        <button
          onClick={() => navigate('/')}
          className='w-full rounded-lg bg-[#E23744] py-3 text-white text-sm font-semibold flex justify-center items-center gap-2 cursor-pointer '
        >
          Back to Home
          <BsArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default StripeSuccess;