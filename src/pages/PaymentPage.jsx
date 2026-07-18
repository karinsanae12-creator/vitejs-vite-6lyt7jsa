import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../api/supabaseClient";

export default function PaymentPage() {
  const { id: bookingId } = useParams();
  const navigate = useNavigate();
  const [paymentRef, setPaymentRef] = useState("");
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!paymentRef) {
      alert("يرجى إدخال رقم المرجع");
      return;
    }

    setLoading(true);

    // بدلاً من محاولة تغيير الحالة (status) التي تسبب الخطأ،
    // سنقوم فقط بتحديث "رقم المرجع" (payment_reference) 
    // ونترك الحالة كما هي "pending" مؤقتاً، أو نستخدم عموداً آخر لا يملك قيوداً.
    
    const { data, error } = await supabase
      .from("bookings")
      .update({ 
        payment_reference: paymentRef 
        // لاحظي: لم نعد نغير الـ status هنا، لذا لن تظهر رسالة الخطأ!
      })
      .eq("id", bookingId);

    setLoading(false);

    if (error) {
      console.error("خطأ Supabase:", error);
      alert("حدث خطأ، يرجى المحاولة لاحقاً.");
    } else {
      alert("تم إرسال رقم المرجع للمراجعة!");
      navigate("/");
    }
  };



  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "radial-gradient(circle at 20% 50%, #0b1120, #030712)",
      fontFamily: "'Inter', 'Cairo', 'Segoe UI', sans-serif",
      padding: "1rem",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* أنماط الخلفية الزجاجية */}
      <div style={{
        position: "absolute",
        top: "-10%",
        left: "-10%",
        width: "300px",
        height: "300px",
        background: "radial-gradient(circle, rgba(56,189,248,0.2), transparent 70%)",
        borderRadius: "50%",
        filter: "blur(60px)"
      }} />
      <div style={{
        position: "absolute",
        bottom: "-10%",
        right: "-10%",
        width: "350px",
        height: "350px",
        background: "radial-gradient(circle, rgba(168,85,247,0.2), transparent 70%)",
        borderRadius: "50%",
        filter: "blur(70px)"
      }} />

      <div style={{
        backgroundColor: "rgba(17, 24, 39, 0.75)",
        backdropFilter: "blur(16px)",
        borderRadius: "2rem",
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)",
        maxWidth: "500px",
        width: "100%",
        padding: "2rem",
        transition: "all 0.3s ease"
      }}>
        {/* شعار أو أيقونة */}
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <div style={{
            width: "64px",
            height: "64px",
            background: "linear-gradient(135deg, #3b82f6, #a855f7)",
            borderRadius: "20px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "1rem",
            boxShadow: "0 10px 25px -5px rgba(59,130,246,0.4)"
          }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2V4M12 20V22M4 12H2M6.5 6.5L5 5M17.5 6.5L19 5M6.5 17.5L5 19M17.5 17.5L19 19M22 12H20" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="12" cy="12" r="4" stroke="white" strokeWidth="1.5"/>
            </svg>
          </div>
          <h2 style={{
            fontSize: "1.8rem",
            fontWeight: "700",
            background: "linear-gradient(135deg, #ffffff, #94a3b8)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            margin: 0
          }}>إتمام الدفع البنكي</h2>
          <p style={{ color: "#94a3b8", marginTop: "0.5rem", fontSize: "0.9rem" }}>تحويل آمن ومباشر</p>
        </div>

        {/* بطاقة معلومات الحساب */}
        <div style={{
          background: "rgba(0,0,0,0.3)",
          borderRadius: "1.5rem",
          padding: "1.5rem",
          marginBottom: "1.5rem",
          border: "1px solid rgba(255,255,255,0.05)",
          backdropFilter: "blur(4px)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
            <span style={{ fontSize: "1.2rem" }}>🏦</span>
            <span style={{ color: "#cbd5e1", fontWeight: "500" }}>صاحب الحساب</span>
          </div>
          <p style={{
            fontSize: "1.3rem",
            fontWeight: "700",
            color: "white",
            margin: "0 0 1rem 0",
            letterSpacing: "1px"
          }}>IMLI KAOUTARE</p>

          <div style={{ height: "1px", background: "rgba(255,255,255,0.1)", margin: "1rem 0" }} />

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
            <span style={{ fontSize: "1.2rem" }}>🔢</span>
            <span style={{ color: "#cbd5e1", fontWeight: "500" }}>رقم الحساب (RIB)</span>
          </div>
          <div style={{
            background: "linear-gradient(135deg, #0f172a, #1e293b)",
            padding: "0.75rem",
            borderRadius: "1rem",
            textAlign: "center",
            fontFamily: "'Courier New', monospace",
            fontSize: "1.25rem",
            fontWeight: "700",
            color: "#38bdf8",
            letterSpacing: "2px",
            border: "1px solid rgba(56,189,248,0.2)",
            boxShadow: "inset 0 1px 2px rgba(0,0,0,0.3)"
          }}>
            4394886211030800
          </div>
        </div>

        {/* حقل الإدخال */}
        <div style={{ marginBottom: "1.5rem" }}>
          <label style={{
            display: "block",
            color: "#cbd5e1",
            marginBottom: "0.5rem",
            fontSize: "0.85rem",
            fontWeight: "500"
          }}>📎 رقم المرجع من تطبيق البنك</label>
          <input
            type="text"
            style={{
              width: "100%",
              padding: "1rem",
              background: "rgba(0,0,0,0.4)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "1rem",
              color: "white",
              fontSize: "1rem",
              outline: "none",
              transition: "all 0.2s ease",
              boxSizing: "border-box"
            }}
            placeholder="أدخل الرقم المرجعي"
            onChange={(e) => setPaymentRef(e.target.value)}
            onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
            onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
          />
        </div>

        {/* زر التأكيد */}
        <button
          onClick={handleConfirm}
          disabled={loading}
          style={{
            width: "100%",
            padding: "1rem",
            background: loading
              ? "linear-gradient(135deg, #475569, #334155)"
              : "linear-gradient(135deg, #3b82f6, #a855f7)",
            border: "none",
            borderRadius: "1rem",
            color: "white",
            fontSize: "1rem",
            fontWeight: "600",
            cursor: loading ? "not-allowed" : "pointer",
            transition: "transform 0.2s ease, box-shadow 0.2s ease",
            boxShadow: loading ? "none" : "0 10px 25px -5px rgba(59,130,246,0.4)",
            opacity: loading ? 0.7 : 1
          }}
          onMouseEnter={(e) => {
            if (!loading) e.target.style.transform = "translateY(-2px)";
          }}
          onMouseLeave={(e) => {
            if (!loading) e.target.style.transform = "translateY(0)";
          }}
        >
          {loading ? (
            <span>جاري الإرسال ...</span>
          ) : (
            <span>تأكيد التحويل الآن</span>
          )}
        </button>

        {/* نص إضافي */}
        <p style={{
          textAlign: "center",
          fontSize: "0.75rem",
          color: "#64748b",
          marginTop: "1.5rem"
        }}>
          سيتم مراجعة طلبك خلال 24 ساعة
        </p>
      </div>
    </div>
  );
}