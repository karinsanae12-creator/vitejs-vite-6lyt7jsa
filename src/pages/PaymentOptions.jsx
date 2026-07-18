import React from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function PaymentOptions() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const paymentMethods = [
    {
      id: "cih",
      name: "التحويل البنكي CIH",
      icon: "🏦",
      description: "تحويل آمن ومباشر عبر تطبيق CIH",
      color: "#3b82f6",
      path: `/payment/${bookingId}`
    },
    {
      id: "attijari",
      name: "التحويل البنكي Attijari",
      icon: "🏛️",
      description: "تحويل فوري من حسابك في التجاري",
      color: "#10b981",
      path: `/payment-attijari/${bookingId}`
    }
  ];

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "radial-gradient(circle at 30% 40%, #0f172a, #020617)",
      fontFamily: "'Inter', 'Cairo', 'Segoe UI', sans-serif",
      padding: "1rem",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* عناصر خلفية زخرفية */}
      <div style={{
        position: "absolute",
        top: "-15%",
        right: "-10%",
        width: "400px",
        height: "400px",
        background: "radial-gradient(circle, rgba(59,130,246,0.15), transparent 70%)",
        borderRadius: "50%",
        filter: "blur(80px)"
      }} />
      <div style={{
        position: "absolute",
        bottom: "-15%",
        left: "-10%",
        width: "350px",
        height: "350px",
        background: "radial-gradient(circle, rgba(168,85,247,0.15), transparent 70%)",
        borderRadius: "50%",
        filter: "blur(80px)"
      }} />
      <div style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: "200px",
        height: "200px",
        background: "radial-gradient(circle, rgba(236,72,153,0.08), transparent 70%)",
        borderRadius: "50%",
        filter: "blur(60px)"
      }} />

      <div style={{
        backgroundColor: "rgba(17, 24, 39, 0.75)",
        backdropFilter: "blur(16px)",
        borderRadius: "2rem",
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)",
        maxWidth: "650px",
        width: "100%",
        padding: "2.5rem",
        transition: "all 0.3s ease"
      }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{
            width: "70px",
            height: "70px",
            background: "linear-gradient(135deg, #3b82f6, #a855f7)",
            borderRadius: "25px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "1.25rem",
            boxShadow: "0 15px 35px -5px rgba(59,130,246,0.4)"
          }}>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 10H21M7 15H11M7 4V6M17 4V6M6 20H18C19.1046 20 20 19.1046 20 18V8C20 6.89543 19.1046 6 18 6H6C4.89543 6 4 6.89543 4 8V18C4 19.1046 4.89543 20 6 20Z" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="17.5" cy="15.5" r="1.5" fill="white"/>
            </svg>
          </div>
          <h2 style={{
            fontSize: "2rem",
            fontWeight: "800",
            background: "linear-gradient(135deg, #ffffff, #94a3b8)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            margin: 0,
            letterSpacing: "-0.02em"
          }}>اختر وسيلة الدفع</h2>
          <p style={{
            color: "#94a3b8",
            marginTop: "0.5rem",
            fontSize: "0.9rem"
          }}>طرق دفع آمنة ومباشرة</p>
        </div>

        {/* خيارات الدفع */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {paymentMethods.map((method) => (
            <button
              key={method.id}
              onClick={() => navigate(method.path)}
              style={{
                width: "100%",
                padding: "1.25rem",
                background: "rgba(0,0,0,0.3)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "1.25rem",
                cursor: "pointer",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                textAlign: "right"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(59,130,246,0.1)";
                e.currentTarget.style.borderColor = "rgba(59,130,246,0.3)";
                e.currentTarget.style.transform = "translateX(-5px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(0,0,0,0.3)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                e.currentTarget.style.transform = "translateX(0)";
              }}
            >
              <div style={{
                fontSize: "2.5rem",
                minWidth: "60px",
                height: "60px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: `linear-gradient(135deg, ${method.color}20, transparent)`,
                borderRadius: "1rem"
              }}>
                {method.icon}
              </div>
              <div style={{ flex: 1, textAlign: "right" }}>
                <h3 style={{
                  color: "white",
                  margin: 0,
                  fontSize: "1.1rem",
                  fontWeight: "600"
                }}>{method.name}</h3>
                <p style={{
                  color: "#94a3b8",
                  margin: "0.25rem 0 0 0",
                  fontSize: "0.8rem"
                }}>{method.description}</p>
              </div>
              <div style={{
                color: method.color,
                fontSize: "1.2rem",
                opacity: 0.7
              }}>
                ←
              </div>
            </button>
          ))}
        </div>

        {/* معلومات أمان إضافية */}
        <div style={{
          marginTop: "2rem",
          paddingTop: "1.5rem",
          borderTop: "1px solid rgba(255,255,255,0.05)",
          display: "flex",
          justifyContent: "center",
          gap: "1.5rem",
          flexWrap: "wrap"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ fontSize: "0.9rem" }}>🔒</span>
            <span style={{ fontSize: "0.75rem", color: "#64748b" }}>دفع آمن 100%</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ fontSize: "0.9rem" }}">⏱️</span>
            <span style={{ fontSize: "0.75rem", color: "#64748b" }}>تأكيد فوري</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ fontSize: "0.9rem" }}>📞</span>
            <span style={{ fontSize: "0.75rem", color: "#64748b" }}>دعم 24/7</span>
          </div>
        </div>

        {/* زر الرجوع */}
        <button
          onClick={() => navigate(-1)}
          style={{
            width: "100%",
            marginTop: "1rem",
            padding: "0.75rem",
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "0.75rem",
            color: "#94a3b8",
            fontSize: "0.85rem",
            cursor: "pointer",
            transition: "all 0.2s ease"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.03)";
            e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
          }}
        >
          ← العودة إلى الخلف
        </button>
      </div>
    </div>
  );
}