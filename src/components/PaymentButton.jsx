import React from "react";
import { useNavigate } from "react-router-dom";

export default function PaymentButton({ bookingId }) {
  const navigate = useNavigate();

  const handleGoToPayment = () => {
    navigate(`/payment/${bookingId}`);
  };

  return (
    <button 
      onClick={handleGoToPayment} 
      className="w-full bg-green-600 text-white py-2 rounded"
    >
      إتمام الدفع الآن
    </button>
  );
}