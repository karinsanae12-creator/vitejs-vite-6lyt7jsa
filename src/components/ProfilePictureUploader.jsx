// src/components/ProfilePictureUploader.jsx
import React, { useState, useEffect } from "react";
import { supabase } from "../api/supabaseClient";

/**
 * props:
 *  - craftsmanId: uuid (قيمة عمود craftsman_profiles.id)
 *  - currentPicture: URL الصورة الحالية (profile_picture_path) — اختياري
 *  - onUpdate(newUrl): callback يتم استدعاؤه بعد نجاح الرفع (اختياري)
 */
const ProfilePictureUploader = ({ craftsmanId, currentPicture = "", onUpdate }) => {
  const [imageUrl, setImageUrl] = useState(currentPicture);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    setImageUrl(currentPicture || "");
  }, [currentPicture]);

  // دالة للرفع
  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setMessage(null);

    // حدود بسيطة لحجم الملف (مثلاً 6MB)
    const MAX_SIZE = 6 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setMessage("حجم الصورة أكبر من 6 ميغابايت، الرجاء اختيار ملف أصغر.");
      return;
    }

    setUploading(true);

    try {
      // 1) جلب المستخدم الحالي
      const { data: userData, error: userErr } = await supabase.auth.getUser();
      if (userErr || !userData?.user) {
        throw new Error("يجب تسجيل الدخول لرفع الصورة.");
      }
      const user = userData.user;

      // 2) التأكد أن هذا المستخدم هو صاحب ملف الحرفي (المالك)
      const { data: profile, error: profileErr } = await supabase
        .from("craftsman_profiles")
        .select("user_id")
        .eq("id", craftsmanId)
        .maybeSingle();

      if (profileErr) throw profileErr;
      if (!profile) throw new Error("الملف الشخصي غير موجود.");
      if (profile.user_id !== user.id) {
        throw new Error("غير مسموح: أنت لست مالك هذا الملف الشخصي.");
      }

      // 3) بناء مسار فريد داخل الباكت (نستخدم uid للمجلد)
      const safeName = file.name.replace(/\s+/g, "_");
      const filePath = `${user.id}/${Date.now()}-${safeName}`;

      // 4) رفع الصورة إلى bucket 'profile_pictures'
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("profile_pictures")
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        throw uploadError;
      }

      // 5) جلب رابط Public (ملاحظة: getPublicUrl ليس async، لذا لا نضع await)
      const { data: urlData } = supabase.storage.from("profile_pictures").getPublicUrl(filePath);
      let publicUrl = urlData?.publicUrl || null;

      // في حال كانت إعدادات الباكت خاصة (private) — نحاول إنشاء رابط مؤقت
      if (!publicUrl) {
        const { data: signedData, error: signedErr } = await supabase.storage
          .from("profile_pictures")
          .createSignedUrl(filePath, 60 * 60); // رابط صالح ساعة
        if (signedErr) throw signedErr;
        publicUrl = signedData?.signedUrl;
      }

      if (!publicUrl) throw new Error("لم نتمكن من الحصول على رابط الصورة.");

      // 6) تحديث عمود profile_picture_path في جدول craftsman_profiles
      const { error: updateErr } = await supabase
        .from("craftsman_profiles")
        .update({ profile_picture_path: publicUrl })
        .eq("id", craftsmanId);

      if (updateErr) throw updateErr;

      // 7) نجاح: حدّث الواجهة
      setImageUrl(publicUrl);
      setMessage("تم رفع الصورة بنجاح.");
      if (onUpdate) onUpdate(publicUrl);
    } catch (err) {
      console.error("Profile upload error:", err);
      setMessage(err.message || "حدث خطأ أثناء رفع الصورة.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ textAlign: "center", direction: "rtl", fontFamily: "'Tajawal', sans-serif" }}>
      <div
        style={{
          width: 150,
          height: 150,
          margin: "0 auto 10px",
          borderRadius: "50%",
          overflow: "hidden",
          border: "3px solid #6CA0DC",
          backgroundColor: "#f5f5f5",
        }}
      >
        <img
          src={imageUrl || "/default-profile.png"}
          alt="صورة الملف الشخصي"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>

      <label
        style={{
          display: "inline-block",
          backgroundColor: "#6CA0DC",
          color: "#fff",
          padding: "8px 14px",
          borderRadius: 8,
          cursor: "pointer",
          fontWeight: 600,
        }}
      >
        {uploading ? "جاري الرفع..." : "تغيير الصورة"}
        <input type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} disabled={uploading} />
      </label>

      {message && <p style={{ marginTop: 10, color: message.includes("نجاح") ? "green" : "red" }}>{message}</p>}
    </div>
  );
};

export default ProfilePictureUploader;