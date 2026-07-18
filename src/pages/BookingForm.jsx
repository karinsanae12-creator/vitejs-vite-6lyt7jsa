import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../api/supabaseClient";

export default function BookingForm() {
  const { craftsmanId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    service_address: "",
    details: "",
    amount: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { alert("يجب تسجيل الدخول!"); return; }

      const { data, error } = await supabase
        .from("bookings")
        .insert([{
          full_name: formData.full_name,
          email: formData.email,
          phone: formData.phone,
          client_id: user.id,
          craftsman_id: craftsmanId,
          service_address: formData.service_address,
          details: formData.details,
          amount: formData.amount,
          status: "pending",
        }])
        .select().single();

      if (error) throw error;
      alert("تم الحجز بنجاح!");
      navigate(`/payment/${data.id}`);
    } catch (err) { alert(err.message); }
    finally { setLoading(false); }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "radial-gradient(circle at 10% 30%, #0f172a, #020617)",
      fontFamily: "'Inter', 'Cairo', 'Segoe UI', sans-serif",
      padding: "2rem 1rem",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* خلفيات زخرفية */}
      <div style={{
        position: "absolute",
        top: "-20%",
        right: "-5%",
        width: "500px",
        height: "500px",
        background: "radial-gradient(circle, rgba(59,130,246,0.15), transparent 70%)",
        borderRadius: "50%",
        filter: "blur(100px)"
      }} />
      <div style={{
        position: "absolute",
        bottom: "-20%",
        left: "-5%",
        width: "450px",
        height: "450px",
        background: "radial-gradient(circle, rgba(168,85,247,0.12), transparent 70%)",
        borderRadius: "50%",
        filter: "blur(100px)"
      }} />
      <div style={{
        position: "absolute",
        top: "40%",
        left: "20%",
        width: "300px",
        height: "300px",
        background: "radial-gradient(circle, rgba(236,72,153,0.08), transparent 70%)",
        borderRadius: "50%",
        filter: "blur(80px)"
      }} />

      <form onSubmit={handleSubmit} style={{
        backgroundColor: "rgba(17, 24, 39, 0.75)",
        backdropFilter: "blur(16px)",
        borderRadius: "2rem",
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)",
        maxWidth: "700px",
        width: "100%",
        padding: "2.5rem",
        transition: "all 0.3s ease"
      }}>
        {/* الهيدر */}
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
              <path d="M12 8V12L15 15M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="12" cy="12" r="2" stroke="white" strokeWidth="1.5"/>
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
          }}>طلب خدمة جديد</h2>
          <p style={{
            color: "#94a3b8",
            marginTop: "0.5rem",
            fontSize: "0.9rem"
          }}>املأ البيانات التالية لإتمام الطلب</p>
        </div>

        {/* شبكة الحقول */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "1.25rem",
          marginBottom: "1.5rem"
        }}>
          {/* الاسم الكامل */}
          <div style={{ position: "relative" }}>
            <label style={{
              display: "block",
              color: "#cbd5e1",
              marginBottom: "0.5rem",
              fontSize: "0.85rem",
              fontWeight: "500"
            }}>
              👤 الاسم الكامل <span style={{ color: "#ef4444" }}>*</span>
            </label>
            <input
              name="full_name"
              placeholder="أدخل اسمك الكامل"
              onChange={handleChange}
              required
              style={{
                width: "100%",
                padding: "0.875rem",
                background: "rgba(0,0,0,0.4)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "1rem",
                color: "white",
                fontSize: "0.95rem",
                outline: "none",
                transition: "all 0.2s ease",
                boxSizing: "border-box"
              }}
              onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
              onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
            />
          </div>

          {/* البريد الإلكتروني */}
          <div>
            <label style={{
              display: "block",
              color: "#cbd5e1",
              marginBottom: "0.5rem",
              fontSize: "0.85rem",
              fontWeight: "500"
            }}>
              📧 البريد الإلكتروني <span style={{ color: "#ef4444" }}>*</span>
            </label>
            <input
              name="email"
              type="email"
              placeholder="example@email.com"
              onChange={handleChange}
              required
              style={{
                width: "100%",
                padding: "0.875rem",
                background: "rgba(0,0,0,0.4)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "1rem",
                color: "white",
                fontSize: "0.95rem",
                outline: "none",
                transition: "all 0.2s ease",
                boxSizing: "border-box"
              }}
              onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
              onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
            />
          </div>

          {/* رقم الهاتف */}
          <div>
            <label style={{
              display: "block",
              color: "#cbd5e1",
              marginBottom: "0.5rem",
              fontSize: "0.85rem",
              fontWeight: "500"
            }}>
              📱 رقم الهاتف <span style={{ color: "#ef4444" }}>*</span>
            </label>
            <input
              name="phone"
              placeholder="+212 6X XX XX XX"
              onChange={handleChange}
              required
              style={{
                width: "100%",
                padding: "0.875rem",
                background: "rgba(0,0,0,0.4)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "1rem",
                color: "white",
                fontSize: "0.95rem",
                outline: "none",
                transition: "all 0.2s ease",
                boxSizing: "border-box"
              }}
              onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
              onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
            />
          </div>

          {/* العنوان */}
          <div>
            <label style={{
              display: "block",
              color: "#cbd5e1",
              marginBottom: "0.5rem",
              fontSize: "0.85rem",
              fontWeight: "500"
            }}>
              🏠 عنوان الخدمة <span style={{ color: "#ef4444" }}>*</span>
            </label>
            <input
              name="service_address"
              placeholder="المدينة، الحي، الشارع"
              onChange={handleChange}
              required
              style={{
                width: "100%",
                padding: "0.875rem",
                background: "rgba(0,0,0,0.4)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "1rem",
                color: "white",
                fontSize: "0.95rem",
                outline: "none",
                transition: "all 0.2s ease",
                boxSizing: "border-box"
              }}
              onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
              onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
            />
          </div>

          {/* المبلغ */}
          <div>
            <label style={{
              display: "block",
              color: "#cbd5e1",
              marginBottom: "0.5rem",
              fontSize: "0.85rem",
              fontWeight: "500"
            }}>
              💰 المبلغ (درهم) <span style={{ color: "#ef4444" }}>*</span>
            </label>
            <input
              name="amount"
              type="number"
              placeholder="0.00"
              onChange={handleChange}
              required
              style={{
                width: "100%",
                padding: "0.875rem",
                background: "rgba(0,0,0,0.4)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "1rem",
                color: "white",
                fontSize: "0.95rem",
                outline: "none",
                transition: "all 0.2s ease",
                boxSizing: "border-box"
              }}
              onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
              onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
            />
          </div>

          {/* التفاصيل - تأخذ عرض كامل */}
          <div style={{ gridColumn: "1/-1" }}>
            <label style={{
              display: "block",
              color: "#cbd5e1",
              marginBottom: "0.5rem",
              fontSize: "0.85rem",
              fontWeight: "500"
            }}>
              📝 تفاصيل الخدمة <span style={{ color: "#ef4444" }}>*</span>
            </label>
            <textarea
              name="details"
              placeholder="صف الخدمة المطلوبة بالتفصيل..."
              onChange={handleChange}
              required
              rows="4"
              style={{
                width: "100%",
                padding: "0.875rem",
                background: "rgba(0,0,0,0.4)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "1rem",
                color: "white",
                fontSize: "0.95rem",
                outline: "none",
                transition: "all 0.2s ease",
                resize: "vertical",
                fontFamily: "inherit",
                boxSizing: "border-box"
              }}
              onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
              onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
            />
          </div>
        </div>

        {/* ملخص الطلب (اختياري) */}
        {formData.amount && (
          <div style={{
            background: "linear-gradient(135deg, rgba(59,130,246,0.1), rgba(168,85,247,0.05))",
            borderRadius: "1rem",
            padding: "1rem",
            marginBottom: "1.5rem",
            border: "1px solid rgba(59,130,246,0.2)",
            textAlign: "center"
          }}>
            <span style={{ color: "#94a3b8", fontSize: "0.85rem" }}>المبلغ الإجمالي</span>
            <div style={{
              fontSize: "1.5rem",
              fontWeight: "bold",
              color: "#38bdf8"
            }}>
              {parseFloat(formData.amount).toFixed(2)} MAD
            </div>
          </div>
        )}

        {/* زر الإرسال */}
        <button
          type="submit"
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
            opacity: loading ? 0.7 : 1,
            position: "relative",
            overflow: "hidden"
          }}
          onMouseEnter={(e) => {
            if (!loading) e.currentTarget.style.transform = "translateY(-2px)";
          }}
          onMouseLeave={(e) => {
            if (!loading) e.currentTarget.style.transform = "translateY(0)";
          }}
        >
          {loading ? (
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
              <span>جاري الحجز</span>
              <span style={{
                display: "inline-block",
                width: "16px",
                height: "16px",
                border: "2px solid white",
                borderTopColor: "transparent",
                borderRadius: "50%",
                animation: "spin 0.6s linear infinite"
              }} />
            </span>
          ) : (
            "تأكيد الحجز والمتابعة للدفع ←"
          )}
        </button>

        {/* روابط إضافية */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: "1.5rem",
          paddingTop: "1rem",
          borderTop: "1px solid rgba(255,255,255,0.05)"
        }}>
          <button
            type="button"
            onClick={() => navigate(-1)}
            style={{
              background: "transparent",
              border: "none",
              color: "#64748b",
              fontSize: "0.85rem",
              cursor: "pointer",
              padding: "0.5rem",
              transition: "color 0.2s ease"
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = "#94a3b8"}
            onMouseLeave={(e) => e.currentTarget.style.color = "#64748b"}
          >
            ← العودة
          </button>
          <div style={{ fontSize: "0.7rem", color: "#475569" }}>
            جميع البيانات آمنة ومشفرة
          </div>
        </div>
      </form>

      {/* إضافة الأنيميشن */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}