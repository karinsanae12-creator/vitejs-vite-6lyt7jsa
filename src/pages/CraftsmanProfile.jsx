// src/pages/CraftsmanProfile.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../api/supabaseClient";
import ChatModal from "../components/ChatModal";
import ProfilePictureUploader from "../components/ProfilePictureUploader";
import GalleryUploader from "../components/GalleryUploader";
import RatingStars from "../components/RatingStars";

const CraftsmanProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [craftsman, setCraftsman] = useState(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [bookingStatus, setBookingStatus] = useState("none");
  const [stats, setStats] = useState({ rating: 0, response: 0 });

  // 🚩 حالات نظام النزاعات الجديد
  const [isDisputeOpen, setIsDisputeOpen] = useState(false);
  const [disputeForm, setDisputeForm] = useState({
    reporter_name: "",
    reporter_contact: "",
    reason: ""
  });
  const [disputeSubmitting, setDisputeSubmitting] = useState(false);

  // جلب بيانات الحرفي
  useEffect(() => {
    const fetchCraftsman = async () => {
      const { data, error } = await supabase
        .from("craftsman_profiles")
        .select("*")
        .eq("id", id)
        .single();

      if (error) console.error("خطأ عند جلب بيانات الحرفي:", error.message);
      else setCraftsman(data);
    };
    fetchCraftsman();
  }, [id]);

  // جلب المستخدم الحالي
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await supabase.auth.getUser();
        setCurrentUser(data?.user ?? null);
      } catch (err) {
        console.error("fetchUser error:", err);
      }
    };
    fetchUser();
  }, []);

  // جلب إحصائيات الحرفي
  useEffect(() => {
    const fetchStats = async () => {
      if (!craftsman) return;

      // جلب متوسط التقييم
      const { data: ratingsData } = await supabase
        .from("ratings")
        .select("rating")
        .eq("craftsman_id", craftsman.id);

      const avgRating = ratingsData?.length 
        ? (ratingsData.reduce((sum, r) => sum + r.rating, 0) / ratingsData.length).toFixed(1)
        : 0;

      setStats({
        rating: avgRating,
        response: 90 // نسبة افتراضية للاستجابة السريعة
      });
    };

    fetchStats();
  }, [craftsman]);

  const initConversation = async () => {
    if (!currentUser) {
      alert("🔒 سجل الدخول لمراسلة الحرفي والاتفاق على تفاصيل الخدمة!");
      return;
    }

    try {
      const { data: convData, error: convError } = await supabase
        .from("conversations")
        .select("*")
        .eq("client_id", currentUser.id)
        .eq("craftsman_id", craftsman.id)
        .maybeSingle();

      if (convError) {
        console.error("خطأ عند البحث عن المحادثة:", convError.message);
        return;
      }

      let conversationIdLocal = convData?.id;

      if (!conversationIdLocal) {
        const { data: newConv, error: insertErr } = await supabase
          .from("conversations")
          .insert({
            client_id: currentUser.id,
            craftsman_id: craftsman.id,
            status: "open",
          })
          .select()
          .single();

        if (insertErr) {
          console.error("خطأ عند إنشاء المحادثة:", insertErr.message);
          return;
        }

        conversationIdLocal = newConv.id;
      }

      const { data: bookingData } = await supabase
        .from("bookings")
        .select("status")
        .eq("client_id", currentUser.id)
        .eq("craftsman_id", craftsman.id)
        .maybeSingle();

      setBookingStatus(bookingData?.status ?? "none");
      setConversationId(conversationIdLocal);
      setIsChatOpen(true);
    } catch (err) {
      console.error("initConversation error:", err);
    }
  };

  // الزر "احجز الآن" يتحقق من التسجيل في جدول clients
  const handleBookingClick = async () => {
    if (!currentUser) {
      alert("🎯 سجل الدخول للوصول إلى عروضنا الحصرية وخدماتنا المميزة!");
      return;
    }

    const { data: clientData, error: clientErr } = await supabase
      .from("clients")
      .select("*")
      .eq("user_id", currentUser.id)
      .single();

    if (clientErr || !clientData) {
      alert("🏆 انضم إلى آلاف العملاء الراضين وابدأ رحلة الحصول على أفضل الخدمات!");
      return;
    }

    // المستخدم مسجل في clients، يمكنه الانتقال لنموذج الحجز
    navigate(`/booking/${craftsman.user_id}`);
  };

  // 📝 إرسال النزاع إلى قاعدة البيانات Supabase
  const handleDisputeSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      alert("🔒 يرجى تسجيل الدخول أولاً لتتمكن من تقديم بلاغ.");
      return;
    }
    
    setDisputeSubmitting(true);
    const { error } = await supabase.from("disputes").insert([
      {
        reporter_name: disputeForm.reporter_name,
        reporter_contact: disputeForm.reporter_contact,
        against_name: craftsman.full_name,
        reason: disputeForm.reason,
        status: "open"
      }
    ]);

    setDisputeSubmitting(false);
    if (error) {
      alert("⚠️ فشل إرسال البلاغ: " + error.message);
    } else {
      alert("⚖️ تم تسجيل نزاعك بنجاح وجاري دراسته من قبل الإدارة. ستتلقى الرد فوراً على وسائل الاتصال الخاصة بك.");
      setIsDisputeOpen(false);
      setDisputeForm({ reporter_name: "", reporter_contact: "", reason: "" });
    }
  };

  if (!craftsman) {
    return (
      <div style={loadingContainerStyle}>
        <div style={spinnerStyle}></div>
        <h3 style={loadingTextStyle}>جاري تحميل بيانات الحرفي...</h3>
        <p style={loadingSubtextStyle}>نقدم لك أفضل الحرفيين المدربين 🎯</p>
      </div>
    );
  }

  return (
    <div style={pageContainerStyle}>
      
      {/* 🏆 شارة التميّز ورابط النزاع المساعد الجانبي */}
      <div style={{ display: "flex", justifyContent: "between", gap: "10px", flexWrap: "wrap" }}>
        <div style={{ ...excellenceBadgeStyle, flex: 1 }}>
          ⭐ حرفي معتمد - جودة مضمونونة
        </div>
        {/* زر النزاع الإستراتيجي اللامع */}
        <button 
          onClick={() => setIsDisputeOpen(true)} 
          style={disputeTriggerBtnStyle}
        >
          ⚖️ واجهتك مشكلة؟ افتح نزاعاً الآن
        </button>
      </div>

      {/* 🎪 البانر الرئيسي */}
      <div style={heroCardStyle}>
        <div style={heroContentStyle}>
          <ProfilePictureUploader
            craftsmanId={craftsman.id}
            currentPicture={craftsman.profile_picture_path}
            onUpdate={(url) => setCraftsman({ ...craftsman, profile_picture_path: url })}
          />

          <div style={profileInfoStyle}>
            <h1 style={nameStyle}>{craftsman.full_name}</h1>
            <p style={taglineStyle}>
              {craftsman.description || "ماهر في تقديم حلول مبتكرة تلبي توقعاتك"}
            </p>

            {/* 📊 إحصائيات الثقة */}
            <div style={statsGridStyle}>
              <div style={statItemStyle}>
                <div style={statNumberStyle}>{stats.rating}</div>
                <div style={statLabelStyle}>تقييم العملاء</div>
              </div>
              <div style={statItemStyle}>
                <div style={statNumberStyle}>{stats.response}%</div>
                <div style={statLabelStyle}>استجابة سريعة</div>
              </div>
            </div>

            {/* 🎯 معلومات الحرفي */}
            <div style={detailsGridStyle}>
              <div style={detailItemStyle}>
                <span style={detailIconStyle}>🛠</span>
                <span style={detailTextStyle}>
                  <strong>سنوات الخبرة:</strong> {craftsman.years_experience ?? "5+️"}
                </span>
              </div>
              <div style={detailItemStyle}>
                <span style={detailIconStyle}>📍</span>
                <span style={detailTextStyle}>
                  <strong>المدينة:</strong> {craftsman.city ?? "مختلف المدن"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 🚀 أزرار التحويل */}
        <div style={ctaSectionStyle}>
          <div style={ctaTextStyle}>
            <h3 style={ctaTitleStyle}>جاهز لبدء مشروعك؟</h3>
            <p style={ctaSubtitleStyle}>اتصل بالحرفي مباشرة واتفق على التفاصيل</p>
          </div>
          
          <div style={buttonsContainerStyle}>
            <button
              onClick={initConversation}
              style={chatButtonStyle}
              onMouseEnter={(e) => e.target.style.transform = "translateY(-2px)"}
              onMouseLeave={(e) => e.target.style.transform = "translateY(0)"}
            >
              <span style={buttonIconStyle}>💬</span>
              مراسلة الحرفي
              <span style={messageLimitStyle}>(5 رسائل مجانية)</span>
            </button>

            <button
              onClick={handleBookingClick}
              style={bookingButtonStyle}
              onMouseEnter={(e) => e.target.style.transform = "translateY(-2px)"}
              onMouseLeave={(e) => e.target.style.transform = "translateY(0)"}
            >
              <span style={buttonIconStyle}>✅</span>
              احجز الخدمة الآن
            </button>
          </div>

          {/* 🛡 ضمانات إضافية */}
          <div style={guaranteesStyle}>
            <div style={guaranteeItemStyle}>
              <span style={guaranteeIconStyle}>🛡</span>
              <span>ضمان الجودة</span>
            </div>
            <div style={guaranteeItemStyle}>
              <span style={guaranteeIconStyle}>💳</span>
              <span>دفع آمن</span>
            </div>
            <div style={guaranteeItemStyle}>
              <span style={guaranteeIconStyle}>🚚</span>
              <span>خدمة سريعة</span>
            </div>
          </div>
        </div>
      </div>

      {/* 🎨 المكونات الإضافية */}
      <GalleryUploader craftsmanId={craftsman.id} currentUser={currentUser} />
      <RatingStars craftsmanId={craftsman.id} currentUser={currentUser} />

      {isChatOpen && conversationId && (
        <ChatModal
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          conversationId={conversationId}
          craftsmanProfile={craftsman}
          currentUser={currentUser}
          bookingStatus={bookingStatus}
        />
      )}

      {/* 📥 المودال الذكي المنبثق لملء بيانات النزاع */}
      {isDisputeOpen && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h3 style={modalTitleStyle}>⚖️ مركز النزاعات - تقديم بلاغ رسمي للإدارة</h3>
            <p style={{ color: "#7f8c8d", fontSize: "0.9rem", marginBottom: "15px" }}>
              سيتم تسجيل الشكوى ضد الحرفي: <strong style={{ color: "#c0392b" }}>{craftsman.full_name}</strong>. يرجى إدخال تفاصيل دقيقة لتتمكن الإدارة من معالجة قضيتك بنجاح.
            </p>
            
            <form onSubmit={handleDisputeSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={labelStyle}>👤 اسمك الكامل الفعلي:</label>
                <input 
                  type="text" 
                  required 
                  style={inputStyle} 
                  value={disputeForm.reporter_name}
                  onChange={(e) => setDisputeForm({ ...disputeForm, reporter_name: e.target.value })}
                  placeholder="مثال: أحمد العمراني"
                />
              </div>

              <div>
                <label style={labelStyle}>📞 رقم الهاتف أو البريد الإلكتروني (لتلقي قرار الإدارة):</label>
                <input 
                  type="text" 
                  required 
                  style={inputStyle} 
                  value={disputeForm.reporter_contact}
                  onChange={(e) => setDisputeForm({ ...disputeForm, reporter_contact: e.target.value })}
                  placeholder="مثال: 0612345678 أو email@domain.com"
                />
              </div>

              <div>
                <label style={labelStyle}>📝 طبيعة المشكلة وتفاصيل النزاع بالكامل:</label>
                <textarea 
                  required 
                  style={{ ...inputStyle, height: "100px", resize: "none" }} 
                  value={disputeForm.reason}
                  onChange={(e) => setDisputeForm({ ...disputeForm, reason: e.target.value })}
                  placeholder="اكتب تفاصيل المشكلة وما حدث لتقوم الإدارة بالتحقق..."
                />
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                <button 
                  type="submit" 
                  disabled={disputeSubmitting} 
                  style={{ ...modalBtnStyle, background: "#c0392b" }}
                >
                  {disputeSubmitting ? "جاري الرفع للأنظمة..." : "إرسال البلاغ رسمياً 🚀"}
                </button>
                <button 
                  type="button" 
                  onClick={() => setIsDisputeOpen(false)} 
                  style={{ ...modalBtnStyle, background: "#7f8c8d" }}
                >
                  إلغاء التراجع
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 💡 تلميحة أخيرة */}
      <div style={tipCardStyle}>
        <div style={tipIconStyle}>💡</div>
        <div style={tipContentStyle}>
          <strong>نصيحة ذهبية:</strong> استخدم الرسائل المجانية للاتفاق على السعر والتفاصيل قبل الحجز النهائي
        </div>
      </div>
    </div>
  );
};

// 🎨 الأنماط الأصلية والمعدلة
const pageContainerStyle = { padding: "20px", direction: "rtl", fontFamily: "'Tajawal', sans-serif", background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)", minHeight: "100vh" };
const excellenceBadgeStyle = { background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)", color: "#fff", padding: "12px 24px", borderRadius: 25, textAlign: "center", fontWeight: "bold", marginBottom: 20, boxShadow: "0 4px 15px rgba(255, 215, 0, 0.3)", fontSize: "0.9rem" };
const heroCardStyle = { background: "rgba(255, 255, 255, 0.95)", padding: 30, borderRadius: 20, marginBottom: 25, boxShadow: "0 15px 50px rgba(0,0,0,0.1)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.2)" };
const heroContentStyle = { display: "flex", gap: 30, alignItems: "flex-start", marginBottom: 25 };
const profileInfoStyle = { flex: 1 };
const nameStyle = { color: "#2c3e50", fontSize: "2.5rem", fontWeight: "700", marginBottom: 10, background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" };
const taglineStyle = { color: "#7f8c8d", fontSize: "1.2rem", lineHeight: 1.6, marginBottom: 25, fontStyle: "italic" };
const statsGridStyle = { display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 20, marginBottom: 25, maxWidth: "300px" };
const statItemStyle = { textAlign: "center", padding: 15, background: "linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)", color: "white", borderRadius: 15, boxShadow: "0 6px 20px rgba(116, 185, 255, 0.3)" };
const statNumberStyle = { fontSize: "1.8rem", fontWeight: "bold", marginBottom: 5 };
const statLabelStyle = { fontSize: "0.8rem", opacity: 0.9 };
const detailsGridStyle = { display: "grid", gap: 12 };
const detailItemStyle = { display: "flex", alignItems: "center", gap: 10, padding: "8px 0" };
const detailIconStyle = { fontSize: "1.2rem" };
const detailTextStyle = { color: "#2c3e50", fontSize: "1rem" };
const ctaSectionStyle = { borderTop: "2px solid #f0f0f0", paddingTop: 25 };
const ctaTextStyle = { textAlign: "center", marginBottom: 20 };
const ctaTitleStyle = { color: "#2c3e50", fontSize: "1.5rem", marginBottom: 8 };
const ctaSubtitleStyle = { color: "#7f8c8d", fontSize: "1rem", fontWeight: "500" };
const buttonsContainerStyle = { display: "flex", gap: 15, justifycontent: "center", marginBottom: 20 };
const chatButtonStyle = { backgroundColor: "#6CA0DC", color: "#fff", border: "none", borderRadius: 12, padding: "15px 20px", cursor: "pointer", fontSize: "1rem", fontWeight: "600", display: "flex", flexDirection: "column", alignItems: "center", gap: 5, transition: "all 0.3s ease", boxShadow: "0 6px 20px rgba(108, 160, 220, 0.3)", minWidth: "160px" };
const bookingButtonStyle = { backgroundColor: "#28a745", color: "#fff", border: "none", borderRadius: 12, padding: "15px 25px", cursor: "pointer", fontSize: "1.1rem", fontWeight: "600", display: "flex", alignItems: "center", gap: 10, transition: "all 0.3s ease", boxShadow: "0 6px 20px rgba(40, 167, 69, 0.3)" };
const buttonIconStyle = { fontSize: "1.2rem" };
const messageLimitStyle = { fontSize: "0.7rem", opacity: 0.9, fontWeight: "normal" };
const guaranteesStyle = { display: "flex", justifyContent: "center", gap: 30 };
const guaranteeItemStyle = { display: "flex", alignItems: "center", gap: 8, color: "#7f8c8d", fontSize: "0.9rem", fontWeight: "500" };
const guaranteeIconStyle = { fontSize: "1.1rem" };
const tipCardStyle = { background: "linear-gradient(135deg, #ffeaa7 0%, #fab1a0 100%)", padding: 20, borderRadius: 15, marginTop: 20, display: "flex", alignItems: "center", gap: 15, boxShadow: "0 4px 15px rgba(250, 177, 160, 0.3)" };
const tipIconStyle = { fontSize: "2rem" };
const tipContentStyle = { color: "#2d3436", fontSize: "0.9rem" };
const loadingContainerStyle = { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "50vh", color: "#2c3e50" };
const spinnerStyle = { width: 50, height: 50, border: "4px solid #f0f0f0", borderTop: "4px solid #667eea", borderRadius: "50%", animation: "spin 1s linear infinite", marginBottom: 20 };
const loadingTextStyle = { marginBottom: 10, fontSize: "1.2rem" };
const loadingSubtextStyle = { color: "#7f8c8d", fontSize: "0.9rem" };

// 🎨 تنسيقات المودال الجديد والزر الإستراتيجي اللامع
const disputeTriggerBtnStyle = { background: "linear-gradient(135deg, #d35400 0%, #c0392b 100%)", color: "#fff", padding: "12px 20px", borderRadius: 25, border: "none", cursor: "pointer", fontWeight: "bold", fontSize: "0.85rem", marginBottom: 20, boxShadow: "0 4px 12px rgba(192, 57, 43, 0.25)", transition: "all 0.3s" };
const modalOverlayStyle = { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.6)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 10000, padding: "20px", backdropFilter: "blur(4px)" };
const modalContentStyle = { background: "#fff", padding: "25px", borderRadius: "16px", maxWidth: "500px", width: "100%", boxShadow: "0 10px 30px rgba(0,0,0,0.25)", textAlign: "right" };
const modalTitleStyle = { color: "#c0392b", margin: "0 0 10px 0", fontSize: "1.25rem", borderBottom: "1px solid #f1f2f6", paddingBottom: "10px" };
const labelStyle = { display: "block", marginBottom: "5px", fontWeight: "600", color: "#2c3e50", fontSize: "0.9rem" };
const inputStyle = { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ced4da", boxSizing: "border-box", fontSize: "0.95rem", outline: "none" };
const modalBtnStyle = { color: "#fff", border: "none", padding: "10px 20px", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "0.9rem" };

// إضافة الأنيميشن
const styles = `
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`;

const styleSheet = document.createElement("style");
styleSheet.innerText = styles;
document.head.appendChild(styleSheet);

export default CraftsmanProfile;