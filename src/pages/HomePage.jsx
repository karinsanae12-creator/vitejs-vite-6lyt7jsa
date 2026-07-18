// src/pages/HomePage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import CraftsmanCard from "../components/CraftsmanCard";
import { supabase } from "../api/supabaseClient";

const HomePage = () => {
  const [craftsmen, setCraftsmen] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const ADMIN_EMAIL = "kaoutarejmili1@gmail.com";

  useEffect(() => {
    const fetchCraftsmen = async () => {
      try {
        setIsLoading(true);
        
        const { data, error } = await supabase
          .from("craftsman_profiles")
          .select("*")
          .eq("is_verified", true)
          .order("created_at", { ascending: false });

        if (error) throw error;

        const processedData = (data || []).map((c) => ({
          id: c.id,
          full_name: c.full_name || "حرفي محترف",
          avatar_url: c.profile_picture_path || "https://via.placeholder.com/150",
          average_rating: c.average_rating || 0,
          description: c.description || "ماهر في تقديم أفضل الخدمات",
          craft_type: c.craft_type || "حرفي",
          years_experience: c.years_experience || 0,
          city: c.city || ""
        }));

        setCraftsmen(processedData);

      } catch (err) {
        console.error("حدث خطأ عند جلب الحرفيين:", err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCraftsmen();
  }, []);

  const handleAdminAccess = () => {
    const accessKey = prompt("🔒 يرجى إدخال رمز المسؤول (Admin Key):");
    if (accessKey !== "admin") {
      alert("❌ الرمز غير صحيح! تم رفض الدخول.");
      return;
    }

    const emailInput = prompt("📧 أدخل بريدك الإلكتروني الخاص بالإدارة لتأكيد الهوية:");
    if (emailInput === ADMIN_EMAIL) {
      navigate("/admin-dashboard");
    } else {
      alert("🚫 البريد الإلكتروني غير مطابِق لبريد مدير المنصة!");
    }
  };

  const filteredCraftsmen = craftsmen.filter((c) =>
    c.full_name.toLowerCase().includes(search.toLowerCase()) ||
    c.description.toLowerCase().includes(search.toLowerCase()) ||
    c.city.toLowerCase().includes(search.toLowerCase()) ||
    (c.craft_type && c.craft_type.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={pageContainerStyle}>
      
      {/* 🎬 هيرو سيكشن مع فيديو خلفية */}
      <div style={heroSectionStyle}>
        {/* فيديو الخلفية */}
        <video 
          autoPlay 
          loop 
          muted 
          playsInline
          style={backgroundVideoStyle}
        >
          <source src="/videos/craftsmen-hero.mp4" type="video/mp4" />
          {/* في حال عدم تحميل الفيديو، تظهر الصورة البديلة */}
          Your browser does not support the video tag.
        </video>
        
        {/* طبقة شفافة لتوضيح النص فوق الفيديو */}
        <div style={heroOverlayStyle}></div>
        
        {/* محتوى الهيرو */}
        <div style={heroContentStyle}>
          <div style={heroTextStyle}>
            <h1 style={heroTitleStyle}>
              وجدت الحل 
              <span style={highlightStyle}> المناسب </span>
              لمشاكلك 🛠
            </h1>
            <p style={heroSubtitleStyle}>
              منصة موثوقة تربطك بأفضل الحرفيين المحترفين في منطقتك
            </p>
            <button 
              style={heroButtonStyle}
              onClick={() => document.querySelector('input')?.focus()}
            >
              ابحث عن حرفيك الآن
            </button>
          </div>
        </div>
      </div>

      {/* 🔍 شريط البحث العملي */}
      <div style={searchSectionStyle}>
        <div style={searchContainerStyle}>
          <div style={searchIconStyle}>🔍</div>
          <input
            type="text"
            placeholder="ابحث عن حرفي، خدمة، أو مدينة..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={searchInputStyle}
          />
        </div>
      </div>

      {/* 🎯 عرض الحرفيين */}
      <div style={craftsmenSectionStyle}>
        <div style={sectionHeaderStyle}>
          <h2 style={sectionTitleStyle}>
            الحرفيون المتاحون
          </h2>
          <p style={sectionSubtitleStyle}>
            اختر من بين الحرفيين المعتمدين والموثوقين
          </p>
        </div>

        {isLoading ? (
          <div style={loadingContainerStyle}>
            <div style={loadingSpinnerStyle}></div>
            <p style={loadingTextStyle}>جاري تحميل الحرفيين...</p>
          </div>
        ) : (
          <>
            <div style={craftsmenGridStyle}>
              {filteredCraftsmen.slice(0, 8).map((craftsman, index) => (
                <div
                  key={craftsman.id}
                  style={{
                    ...craftsmanCardWrapperStyle,
                    animationDelay: `${index * 0.1}s`
                  }}
                  onClick={() => navigate(`/craftsman/${craftsman.id}`)}
                >
                  <CraftsmanCard craftsman={craftsman} />
                </div>
              ))}
            </div>

            {filteredCraftsmen.length > 8 && (
              <div style={navigationSectionStyle}>
                <button 
                  style={seeMoreButtonStyle}
                  onClick={() => {
                    alert(`هناك ${filteredCraftsmen.length} حرفي متاح. استخدم البحث للعثور على المزيد.`);
                  }}
                >
                  عرض المزيد من النتائج
                </button>
              </div>
            )}

            {filteredCraftsmen.length === 0 && search && (
              <div style={noResultsStyle}>
                <div style={noResultsIconStyle}>🔍</div>
                <h3 style={noResultsTitleStyle}>لم نعثر على نتائج</h3>
                <p style={noResultsTextStyle}>
                  حاول البحث بكلمات أخرى أو تصفح جميع الحرفيين المتاحين
                </p>
                <button 
                  style={clearSearchButtonStyle}
                  onClick={() => setSearch("")}
                >
                  عرض جميع الحرفيين
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* 💎 مزايا المنصة الواقعية */}
      <div style={featuresSectionStyle}>
        <h2 style={sectionTitleStyle}>لماذا تختار منصتنا؟</h2>
        <div style={featuresGridStyle}>
          <div style={featureItemStyle}>
            <div style={featureIconStyle}>✅</div>
            <h3 style={featureTitleStyle}>حرفيون معتمدون</h3>
            <p style={featureTextStyle}>جميع الحرفيين يمرون بعملية التحقق</p>
          </div>
          <div style={featureItemStyle}>
            <div style={featureIconStyle}>💬</div>
            <h3 style={featureTitleStyle}>تواصل مباشر</h3>
            <p style={featureTextStyle}>تحدث مع الحرفي قبل الحجز</p>
          </div>
          <div style={featureItemStyle}>
            <div style={featureIconStyle}>🛡</div>
            <h3 style={featureTitleStyle}>خدمة آمنة</h3>
            <p style={featureTextStyle}>منصة موثوقة لحماية جميع الأطراف</p>
          </div>
        </div>
      </div>

      {/* 📞 دعوة عملية للاستخدام */}
      <div style={ctaSectionStyle}>
        <div style={ctaContentStyle}>
          <h2 style={ctaTitleStyle}>جاهز لبدء مشروعك?</h2>
          <p style={ctaTextStyle}>
            ابحث عن الحرفي المناسب وابدأ في دقائق
          </p>
          <button 
            style={ctaButtonStyle}
            onClick={() => document.querySelector('input')?.focus()}
          >
            ابدأ البحث الآن
          </button>
        </div>
      </div>

      {/* 📞 تذييل الصفحة */}
      <div style={footerStyle}>
        <p style={{ margin: 0, fontSize: "0.95rem" }}>© 2026 جميع الحقوق محفوظة لمنصة الحرفي لتأمين الخدمات.</p>
        <button onClick={handleAdminAccess} style={adminSecretLinkStyle}>
          🔒 إدارة المنصة والتحويلات المالية
        </button>
      </div>

    </div>
  );
};

// 🎨 الأنماط المحسنة مع فيديو الخلفية
const pageContainerStyle = { backgroundColor: "#ffffff", minHeight: "100vh", fontFamily: "'Tajawal', sans-serif", direction: "rtl" };

// 🎬 أنماط الهيرو مع الفيديو
const heroSectionStyle = { 
  position: "relative",
  height: "80vh",
  minHeight: "500px",
  overflow: "hidden",
  display: "flex",
  alignItems: "center",
  justifyContent: "center"
};

const backgroundVideoStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "100%",
  height: "100%",
  objectFit: "cover",
  zIndex: 0
};

const heroOverlayStyle = {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0, 0, 0, 0.5)", // طبقة شفافة لتوضيح النص
  zIndex: 1
};

const heroContentStyle = { 
  position: "relative",
  zIndex: 2,
  maxWidth: "800px", 
  margin: "0 auto", 
  padding: "20px",
  textAlign: "center"
};

const heroTextStyle = { textAlign: "center" };
const heroTitleStyle = { 
  fontSize: "3rem", 
  fontWeight: "700", 
  marginBottom: "20px", 
  lineHeight: "1.3",
  color: "white",
  textShadow: "0 2px 20px rgba(0,0,0,0.3)"
};

const highlightStyle = { color: "#FFD700" };
const heroSubtitleStyle = { 
  fontSize: "1.3rem", 
  opacity: "0.95", 
  lineHeight: "1.6",
  color: "white",
  textShadow: "0 2px 10px rgba(0,0,0,0.3)",
  marginBottom: "30px"
};

const heroButtonStyle = {
  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  color: "white",
  border: "none",
  padding: "16px 40px",
  borderRadius: "50px",
  fontSize: "1.1rem",
  fontWeight: "600",
  cursor: "pointer",
  transition: "all 0.3s ease",
  boxShadow: "0 4px 20px rgba(102, 126, 234, 0.4)",
  marginTop: "10px"
};

// باقي الأنماط كما هي
const searchSectionStyle = { padding: "40px 20px", background: "#f8f9fa" };
const searchContainerStyle = { maxWidth: "600px", margin: "0 auto", position: "relative" };
const searchIconStyle = { position: "absolute", left: "20px", top: "50%", transform: "translateY(-50%)", fontSize: "1.2rem", color: "#666" };
const searchInputStyle = { width: "100%", padding: "16px 50px 16px 20px", borderRadius: "50px", border: "2px solid #e9ecef", fontSize: "1.1rem", outline: "none", transition: "all 0.3s ease", boxShadow: "0 4px 15px rgba(0,0,0,0.1)" };
const craftsmenSectionStyle = { padding: "60px 20px", background: "white" };
const sectionHeaderStyle = { textAlign: "center", marginBottom: "40px" };
const sectionTitleStyle = { fontSize: "2rem", fontWeight: "700", marginBottom: "15px", color: "#2c3e50" };
const sectionSubtitleStyle = { fontSize: "1.1rem", color: "#666", maxWidth: "600px", margin: "0 auto" };
const craftsmenGridStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "25px", maxWidth: "1200px", margin: "0 auto" };
const craftsmanCardWrapperStyle = { cursor: "pointer", transition: "all 0.3s ease", animation: "fadeInUp 0.6s ease-out", opacity: 0, animationFillMode: "forwards" };
const navigationSectionStyle = { display: "flex", justifyContent: "center", marginTop: "40px" };
const seeMoreButtonStyle = { background: "#667eea", color: "white", border: "none", padding: "12px 30px", borderRadius: "8px", fontSize: "1rem", fontWeight: "600", cursor: "pointer", transition: "all 0.3s ease" };
const noResultsStyle = { textAlign: "center", padding: "60px 20px", color: "#666" };
const noResultsIconStyle = { fontSize: "4rem", marginBottom: "20px" };
const noResultsTitleStyle = { fontSize: "1.5rem", marginBottom: "15px", color: "#2c3e50" };
const noResultsTextStyle = { fontSize: "1rem", marginBottom: "25px", lineHeight: "1.6" };
const clearSearchButtonStyle = { background: "#667eea", color: "white", border: "none", padding: "10px 25px", borderRadius: "8px", cursor: "pointer", fontSize: "1rem" };
const featuresSectionStyle = { padding: "60px 20px", background: "#f8f9fa" };
const featuresGridStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "30px", maxWidth: "900px", margin: "0 auto" };
const featureItemStyle = { textAlign: "center", padding: "30px 20px", background: "white", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.1)" };
const featureIconStyle = { fontSize: "2.5rem", marginBottom: "20px" };
const featureTitleStyle = { fontSize: "1.3rem", fontWeight: "600", marginBottom: "15px", color: "#2c3e50" };
const featureTextStyle = { color: "#666", lineHeight: "1.6" };
const ctaSectionStyle = { padding: "60px 20px", background: "white", textAlign: "center" };
const ctaContentStyle = { maxWidth: "600px", margin: "0 auto" };
const ctaTitleStyle = { fontSize: "2rem", fontWeight: "700", marginBottom: "20px", color: "#2c3e50" };
const ctaTextStyle = { fontSize: "1.1rem", marginBottom: "30px", color: "#666" };
const ctaButtonStyle = { background: "#27ae60", color: "white", border: "none", padding: "15px 35px", borderRadius: "8px", fontSize: "1.1rem", fontWeight: "600", cursor: "pointer", transition: "all 0.3s ease" };
const loadingContainerStyle = { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px" };
const loadingSpinnerStyle = { width: "50px", height: "50px", border: "4px solid #f0f0f0", borderTop: "4px solid #667eea", borderRadius: "50%", animation: "spin 1s linear infinite", marginBottom: "20px" };
const loadingTextStyle = { color: "#666", fontSize: "1.1rem" };
const footerStyle = { background: "#2c3e50", color: "#fff", padding: "35px 20px", textAlign: "center", marginTop: "60px", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" };
const adminSecretLinkStyle = { background: "transparent", color: "#f39c12", border: "1px dashed #f39c12", padding: "8px 18px", borderRadius: "6px", cursor: "pointer", fontSize: "0.85rem", fontWeight: "bold", transition: "all 0.2s" };

// إضافة الأنيميشنز
const styles = `
@keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
`;

if (typeof document !== "undefined") {
  const styleSheet = document.createElement("style");
  styleSheet.innerText = styles;
  document.head.appendChild(styleSheet);
}

export default HomePage;