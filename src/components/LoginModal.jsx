// src/components/LoginModal.jsx
import React, { useState } from "react";
import { supabase } from "../api/supabaseClient";

const LoginModal = ({ onClose }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError("");

    try {
      // تسجيل الدخول عبر Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      const user = data.user;

      if (!user) {
        throw new Error("تعذر الحصول على بيانات المستخدم بعد تسجيل الدخول");
      }

      // 👇 التحقق من هل المستخدم حرفي
      const { data: craftsmanProfile } = await supabase
        .from("craftsman_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (craftsmanProfile) {
        alert("تم تسجيل الدخول كحرفي ✅");
        onClose();
        window.location.href = `/craftsman/${craftsmanProfile.id}`; // توجهه لصفحة الحرفي
        return;
      }

      // 👇 إذا لم يكن حرفي → التحقق من هل المستخدم عميل
      const { data: clientProfile } = await supabase
        .from("clients")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (clientProfile) {
        alert("تم تسجيل الدخول كعميل ✅");
        onClose();
        window.location.href = "/"; // توجهه للصفحة الرئيسية
        return;
      }

      // 👇 إذا لم يكن في أي جدول
      alert("تم تسجيل الدخول، لكن لم يتم العثور على بياناتك في أي جدول!");
      onClose();
      window.location.href = "/";
    } catch (err) {
      console.error(err);
      setError(err.message || "حدث خطأ أثناء تسجيل الدخول");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          backgroundColor: "#f7f7f7",
          padding: "30px",
          borderRadius: "12px",
          width: "350px",
          boxShadow: "0 0 15px rgba(0,0,0,0.3)",
          textAlign: "right",
        }}
      >
        <h2 style={{ color: "#0d6efd", marginBottom: "20px" }}>تسجيل الدخول</h2>

        <input
          type="email"
          placeholder="البريد الإلكتروني"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
        />
        <input
          type="password"
          placeholder="كلمة المرور"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />

        {error && <p style={{ color: "#d9534f" }}>{error}</p>}

        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button
            onClick={handleLogin}
            disabled={loading}
            style={{
              backgroundColor: "#90ee90",
              border: "none",
              padding: "10px 20px",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            {loading ? "جاري الدخول..." : "دخول"}
          </button>

          <button
            onClick={onClose}
            style={{
              backgroundColor: "#d2b48c",
              border: "none",
              padding: "10px 20px",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};

const inputStyle = {
  width: "100%",
  padding: "10px",
  marginBottom: "15px",
  borderRadius: "6px",
  border: "1px solid #ccc",
};

export default LoginModal;