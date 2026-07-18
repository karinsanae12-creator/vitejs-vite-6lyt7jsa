// src/pages/Register.jsx
import React, { useState } from "react";
import { supabase } from "../api/supabaseClient";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();
  const [role, setRole] = useState("client"); // client أو craftsman
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState(""); // للعميل
  const [craft, setCraft] = useState(""); // للحرفي
  const [city, setCity] = useState(""); // للحرفي
  const [description, setDescription] = useState(""); // للحرفي
  const [yearsExperience, setYearsExperience] = useState(""); // للحرفي
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1️⃣ إنشاء مستخدم في Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { role } },
      });

      if (authError) throw authError;
      if (!authData?.user) throw new Error("لم يتم إنشاء المستخدم");

      const userId = authData.user.id;

      // 2️⃣ حسب الدور، إنشاء سجل في جدول مناسب
      if (role === "craftsman") {
        // جدول craftsman_profiles
        const { data: profile, error: profileError } = await supabase
          .from("craftsman_profiles")
          .insert({
            user_id: userId,
            full_name: fullName,
            category_id: null, // يمكنك تعديل الاختيار لاحقًا
            city,
            description,
            years_experience: parseInt(yearsExperience || "0"),
            created_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (profileError) throw profileError;
        
        // ✅ الحرفي يذهب لصفحته ويبقى فيها
        navigate(`/craftsman/${profile.id}`, { replace: true });
        alert("تم تسجيل الحرفي بنجاح! 🛠");

      } else {
        // جدول clients
        const { error: clientError } = await supabase.from("clients").insert({
          user_id: userId,
          full_name: fullName,
          email,
          phone,
          created_at: new Date().toISOString(),
        });
        if (clientError) throw clientError;
        
        // ✅ العميل يذهب للصفحة الرئيسية كمستكشف
        navigate("/", { replace: true });
        alert("تم تسجيل العميل بنجاح! 👤");
      }

    } catch (err) {
      console.error(err);
      alert("حدث خطأ أثناء التسجيل: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(120deg, #89f7fe, #66a6ff)",
        fontFamily: "'Tajawal', sans-serif",
        padding: 20,
      }}
    >
      <form
        onSubmit={handleRegister}
        style={{
          background: "#fff",
          padding: 30,
          borderRadius: 12,
          maxWidth: 450,
          width: "100%",
          boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
        }}
      >
        <h2 style={{ textAlign: "center", color: "#6CA0DC" }}>إنشاء حساب جديد</h2>

        {/* اختيار الدور */}
        <div style={{ marginBottom: 15, display: "flex", justifyContent: "space-around" }}>
          <label style={{ cursor: "pointer" }}>
            <input
              type="radio"
              value="client"
              checked={role === "client"}
              onChange={() => setRole("client")}
            />{" "}
            مستخدم / عميل
          </label>
          <label style={{ cursor: "pointer" }}>
            <input
              type="radio"
              value="craftsman"
              checked={role === "craftsman"}
              onChange={() => setRole("craftsman")}
            />{" "}
            حرفي
          </label>
        </div>

        {/* الحقول المشتركة */}
        <input
          type="text"
          placeholder="الاسم الكامل"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          style={inputStyle}
        />
        <input
          type="email"
          placeholder="البريد الإلكتروني"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={inputStyle}
        />
        <input
          type="password"
          placeholder="كلمة المرور"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={inputStyle}
        />

        {/* الحقول الخاصة بالعميل */}
        {role === "client" && (
          <input
            type="text"
            placeholder="رقم الهاتف"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            style={inputStyle}
          />
        )}

        {/* الحقول الخاصة بالحرفي */}
        {role === "craftsman" && (
          <>
            <input
              type="text"
              placeholder="اكتب حرفتك"
              value={craft}
              onChange={(e) => setCraft(e.target.value)}
              style={inputStyle}
            />
            <input
              type="text"
              placeholder="المدينة"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              style={inputStyle}
            />
            <textarea
              placeholder="نبذة عنك"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ ...inputStyle, height: 80 }}
            />
            <input
              type="number"
              placeholder="سنوات الخبرة"
              value={yearsExperience}
              onChange={(e) => setYearsExperience(e.target.value)}
              style={inputStyle}
            />
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            ...inputStyle,
            backgroundColor: "#6CA0DC",
            color: "#fff",
            border: "none",
            cursor: "pointer",
            fontWeight: "bold",
            marginTop: 10,
          }}
        >
          {loading ? "جاري التسجيل..." : "تسجيل"}
        </button>
      </form>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px",
  marginBottom: 12,
  borderRadius: 6,
  border: "1px solid #ccc",
  fontSize: 14,
};