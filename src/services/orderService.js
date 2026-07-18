// src/services/orderService.js
import { supabase } from './supabaseClient'; // تأكدي من مسار ملف الإعداد الخاص بك

export const handleUploadPayment = async (orderId, paymentRef) => {
  const { data, error } = await supabase
    .from('orders')
    .update({ 
      payment_status: 'uploaded', 
      payment_reference: paymentRef,
      updated_at: new Date() 
    })
    .eq('id', orderId);

  if (error) {
    throw error; // نترك المكون هو من يقرر كيف يعرض الخطأ
  }
  return data;
};