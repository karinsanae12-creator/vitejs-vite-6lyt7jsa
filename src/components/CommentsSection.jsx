import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function RatingSection({ craftsmanId }) {
  const [ratings, setRatings] = useState([]);
  const [newRating, setNewRating] = useState({
    craftsmanship: 5,
    communication: 5,
    overall: 5,
    comment: "",
  });
  const [user, setUser] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };
    getUser();
  }, []);

  useEffect(() => {
    const fetchRatings = async () => {
      const { data, error } = await supabase
        .from("ratings")
        .select("*, clients(full_name)")
        .eq("craftsman_id", craftsmanId)
        .order("created_at", { ascending: false });
      if (error) console.error(error);
      else setRatings(data);
    };
    fetchRatings();
  }, [craftsmanId]);

  const submitRating = async () => {
    if (!user) return alert("🔐 سجل الدخول لتشارك بتجربتك وتفيد الآخرين!");

    setIsSubmitting(true);
    
    const { error } = await supabase.from("ratings").insert([
      {
        craftsman_id: craftsmanId,
        client_id: user.id,
        craftsmanship_rating: newRating.craftsmanship,
        communication_rating: newRating.communication,
        overall_rating: newRating.overall,
        comment: newRating.comment,
      },
    ]);

    if (error) {
      console.error(error);
      alert("⚠ حدث خطأ أثناء إرسال التقييم، حاول مرة أخرى");
    } else {
      // تحديث التقييمات محليًا بعد الإضافة
      setRatings((prev) => [
        {
          craftsman_id: craftsmanId,
          client_id: user.id,
          craftsmanship_rating: newRating.craftsmanship,
          communication_rating: newRating.communication,
          overall_rating: newRating.overall,
          comment: newRating.comment,
          created_at: new Date().toISOString(),
          clients: { full_name: "أنت" }
        },
        ...prev,
      ]);
      
      setNewRating({
        craftsmanship: 5,
        communication: 5,
        overall: 5,
        comment: "",
      });
      
      // تأثير نفسي: تأكيد النجاح
      setTimeout(() => {
        alert(`🎉 شكراً لك! رأيك الثمين يساعد الآخرين على اتخاذ القرار الصحيح!\n\n⭐ تمت إضافة تقييمك بنجاح`);
      }, 100);
    }
    setIsSubmitting(false);
  };

  // حساب متوسط التقييمات
  const avgCraftsmanship = ratings.length > 0
    ? (ratings.reduce((sum, r) => sum + r.craftsmanship_rating, 0) / ratings.length).toFixed(1)
    : 0;
  const avgCommunication = ratings.length > 0
    ? (ratings.reduce((sum, r) => sum + r.communication_rating, 0) / ratings.length).toFixed(1)
    : 0;
  const avgOverall = ratings.length > 0
    ? (ratings.reduce((sum, r) => sum + r.overall_rating, 0) / ratings.length).toFixed(1)
    : 0;

  // إنشاء نجوم التقييم
  const renderStars = (rating) => {
    return "⭐".repeat(Math.floor(rating)) + "☆".repeat(5 - Math.floor(rating));
  };

  return (
    <div style={containerStyle}>
      {/* 🏆 قسم الإحصائيات */}
      <div style={statsCardStyle}>
        <h2 style={titleStyle}>📊 آراء العملاء</h2>
        <p style={subtitleStyle}>ثقة {ratings.length} عميل تدعم هذا الحرفي</p>
        
        <div style={statsGridStyle}>
          <div style={statItemStyle}>
            <div style={statNumberStyle}>{avgOverall}/5</div>
            <div style={statStarsStyle}>{renderStars(avgOverall)}</div>
            <div style={statLabelStyle}>التقييم العام</div>
          </div>
          
          <div style={statItemStyle}>
            <div style={statNumberStyle}>{avgCraftsmanship}/5</div>
            <div style={statStarsStyle}>{renderStars(avgCraftsmanship)}</div>
            <div style={statLabelStyle}>اتقان العمل</div>
          </div>
          
          <div style={statItemStyle}>
            <div style={statNumberStyle}>{avgCommunication}/5</div>
            <div style={statStarsStyle}>{renderStars(avgCommunication)}</div>
            <div style={statLabelStyle}>جودة التعامل</div>
          </div>
          
          <div style={statItemStyle}>
            <div style={statNumberStyle}>{ratings.length}+</div>
            <div style={statIconStyle}>👥</div>
            <div style={statLabelStyle}>عملاء وثقوا بنا</div>
          </div>
        </div>

        {/* شهادة جودة */}
        {avgOverall >= 4.5 && (
          <div style={badgeStyle}>
            🏆 <strong>جودة متميزة</strong> - موصى به من قبل العملاء
          </div>
        )}
      </div>

      {/* ✍ نموذج إضافة التقييم */}
      <div style={formCardStyle}>
        <h3 style={formTitleStyle}>شارك بتجربتك وساعد الآخرين</h3>
        <p style={formSubtitleStyle}>رأيك يساعد أكثر من {ratings.length} عميل على اتخاذ القرار الصحيح</p>
        
        <div style={formGridStyle}>
          <div style={inputGroupStyle}>
            <label style={labelStyle}>🎨 إتقان العمل</label>
            <div style={starsInputStyle}>
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  style={{
                    ...starStyle,
                    ...(star <= newRating.craftsmanship ? activeStarStyle : {})
                  }}
                  onClick={() => setNewRating({ ...newRating, craftsmanship: star })}
                >
                  ⭐
                </span>
              ))}
            </div>
            <div style={ratingHintStyle}>{newRating.craftsmanship}/5 - {["ضعيف", "مقبول", "جيد", "ممتاز", "رائع"][newRating.craftsmanship - 1]}</div>
          </div>

          <div style={inputGroupStyle}>
            <label style={labelStyle}>💬 جودة التعامل</label>
            <div style={starsInputStyle}>
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  style={{
                    ...starStyle,
                    ...(star <= newRating.communication ? activeStarStyle : {})
                  }}
                  onClick={() => setNewRating({ ...newRating, communication: star })}
                >
                  ⭐
                </span>
              ))}
            </div>
            <div style={ratingHintStyle}>{newRating.communication}/5 - {["سيء", "مقبول", "جيد", "ممتاز", "استثنائي"][newRating.communication - 1]}</div>
          </div>

          <div style={inputGroupStyle}>
            <label style={labelStyle}>🏆 التقييم العام</label>
            <div style={starsInputStyle}>
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  style={{
                    ...starStyle,
                    ...(star <= newRating.overall ? activeStarStyle : {})
                  }}
                  onClick={() => setNewRating({ ...newRating, overall: star })}
                >
                  ⭐
                </span>
              ))}
            </div>
            <div style={ratingHintStyle}>{newRating.overall}/5 - {["لا أنصح", "مقبول", "جيد", "ممتاز", "أنصح بشدة"][newRating.overall - 1]}</div>
          </div>
        </div>

        <div style={inputGroupStyle}>
          <label style={labelStyle}>📝 شارك تجربتك (اختياري)</label>
          <textarea
            value={newRating.comment}
            onChange={(e) => setNewRating({ ...newRating, comment: e.target.value })}
            placeholder="اكتب تجربتك مع الحرفي... ما الذي أعجبك؟ هل تنصح الآخرين؟"
            style={textareaStyle}
            maxLength={500}
          />
          <div style={charCountStyle}>{newRating.comment.length}/500 حرف</div>
        </div>

        <button
          onClick={submitRating}
          disabled={isSubmitting}
          style={isSubmitting ? submitButtonDisabledStyle : submitButtonStyle}
        >
          {isSubmitting ? (
            <div style={loadingStyle}>
              <div style={spinnerStyle}></div>
              جاري نشر تجربتك...
            </div>
          ) : (
            "🎯 نشر التقييم لمساعدة الآخرين"
          )}
        </button>

        {!user && (
          <div style={loginPromptStyle}>
            🔐 <strong>سجل الدخول</strong> لتشارك بتجربتك وتكسب ثقة العملاء
          </div>
        )}
      </div>

      {/* 📝 قائمة التقييمات */}
      <div style={reviewsCardStyle}>
        <h3 style={reviewsTitleStyle}>📖 آراء العملاء الحقيقية</h3>
        <p style={reviewsSubtitleStyle}>شهادات حقيقية من أناس اختبروا الجودة</p>
        
        {ratings.length === 0 ? (
          <div style={emptyReviewsStyle}>
            <div style={emptyIconStyle}>💫</div>
            <h4 style={emptyTitleStyle}>كن أول من يشارك تجربته!</h4>
            <p style={emptyTextStyle}>سجل تجربتك وكن السبب في ثقة الآخرين بهذا الحرفي</p>
          </div>
        ) : (
          <div style={reviewsListStyle}>
            {ratings.map((rating, index) => (
              <div key={index} style={reviewItemStyle}>
                <div style={reviewHeaderStyle}>
                  <div style={reviewerStyle}>
                    <div style={avatarStyle}>👤</div>
                    <div>
                      <div style={reviewerNameStyle}>
                        {rating.clients?.full_name || "عميل"}
                      </div>
                      <div style={reviewDateStyle}>
                        {new Date(rating.created_at).toLocaleDateString('ar-EG')}
                      </div>
                    </div>
                  </div>
                  <div style={reviewStatsStyle}>
                    <div style={reviewRatingStyle}>
                      {renderStars(rating.overall_rating)}
                    </div>
                  </div>
                </div>
                
                {rating.comment && (
                  <div style={reviewCommentStyle}>
                    "{rating.comment}"
                  </div>
                )}
                
                <div style={reviewDetailsStyle}>
                  <span style={detailItemStyle}>🎨 الاتقان: {rating.craftsmanship_rating}/5</span>
                  <span style={detailItemStyle}>💬 التعامل: {rating.communication_rating}/5</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// 🎨 الأنماط المحسنة
const containerStyle = {
  direction: "rtl",
  fontFamily: "'Tajawal', sans-serif"
};

const statsCardStyle = {
  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  padding: "30px",
  borderRadius: "20px",
  color: "white",
  marginBottom: "25px",
  boxShadow: "0 10px 30px rgba(0,0,0,0.15)"
};

const titleStyle = {
  fontSize: "1.8rem",
  fontWeight: "700",
  marginBottom: "8px",
  textAlign: "center"
};

const subtitleStyle = {
  fontSize: "1rem",
  opacity: "0.9",
  textAlign: "center",
  marginBottom: "25px"
};

const statsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
  gap: "20px",
  marginBottom: "20px"
};

const statItemStyle = {
  textAlign: "center",
  background: "rgba(255,255,255,0.1)",
  padding: "20px 15px",
  borderRadius: "12px",
  backdropFilter: "blur(10px)"
};

const statNumberStyle = {
  fontSize: "1.8rem",
  fontWeight: "700",
  marginBottom: "8px"
};

const statStarsStyle = {
  fontSize: "1.2rem",
  marginBottom: "8px"
};

const statIconStyle = {
  fontSize: "1.5rem",
  marginBottom: "8px"
};

const statLabelStyle = {
  fontSize: "0.9rem",
  opacity: "0.9"
};

const badgeStyle = {
  background: "rgba(255,255,255,0.2)",
  padding: "12px 20px",
  borderRadius: "25px",
  textAlign: "center",
  fontSize: "0.9rem",
  backdropFilter: "blur(10px)",
  border: "1px solid rgba(255,255,255,0.3)"
};

const formCardStyle = {
  background: "white",
  padding: "30px",
  borderRadius: "20px",
  marginBottom: "25px",
  boxShadow: "0 5px 20px rgba(0,0,0,0.08)",
  border: "1px solid rgba(0,0,0,0.05)"
};

const formTitleStyle = {
  fontSize: "1.4rem",
  fontWeight: "600",
  marginBottom: "8px",
  color: "#2c3e50"
};

const formSubtitleStyle = {
  fontSize: "0.95rem",
  color: "#7f8c8d",
  marginBottom: "25px"
};

const formGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: "20px",
  marginBottom: "20px"
};

const inputGroupStyle = {
  marginBottom: "20px"
};

const labelStyle = {
  display: "block",
  fontWeight: "600",
  marginBottom: "10px",
  color: "#2c3e50",
  fontSize: "1rem"
};

const starsInputStyle = {
  display: "flex",
  gap: "5px",
  marginBottom: "8px"
};

const starStyle = {
  fontSize: "1.8rem",
  cursor: "pointer",
  transition: "all 0.2s ease",
  opacity: "0.6"
};

const activeStarStyle = {
  opacity: "1",
  transform: "scale(1.1)"
};

const ratingHintStyle = {
  fontSize: "0.85rem",
  color: "#7f8c8d",
  textAlign: "center"
};

const textareaStyle = {
  width: "100%",
  padding: "15px",
  borderRadius: "12px",
  border: "2px solid #e9ecef",
  resize: "vertical",
  minHeight: "100px",
  fontSize: "1rem",
  transition: "all 0.3s ease",
  fontFamily: "'Tajawal', sans-serif"
};

const charCountStyle = {
  fontSize: "0.8rem",
  color: "#7f8c8d",
  textAlign: "left",
  marginTop: "5px"
};

const submitButtonStyle = {
  width: "100%",
  padding: "18px",
  background: "linear-gradient(135deg, #27ae60 0%, #2ecc71 100%)",
  color: "white",
  border: "none",
  borderRadius: "12px",
  fontSize: "1.1rem",
  fontWeight: "600",
  cursor: "pointer",
  transition: "all 0.3s ease",
  boxShadow: "0 6px 20px rgba(39, 174, 96, 0.3)"
};

const submitButtonDisabledStyle = {
  ...submitButtonStyle,
  background: "#bdc3c7",
  cursor: "not-allowed",
  boxShadow: "none"
};

const loadingStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "10px"
};

const spinnerStyle = {
  width: "18px",
  height: "18px",
  border: "2px solid transparent",
  borderTop: "2px solid white",
  borderRadius: "50%",
  animation: "spin 1s linear infinite"
};

const loginPromptStyle = {
  background: "linear-gradient(135deg, #ffeaa7 0%, #fab1a0 100%)",
  padding: "15px",
  borderRadius: "10px",
  textAlign: "center",
  marginTop: "15px",
  color: "#2d3436",
  fontSize: "0.9rem"
};

const reviewsCardStyle = {
  background: "white",
  padding: "30px",
  borderRadius: "20px",
  boxShadow: "0 5px 20px rgba(0,0,0,0.08)",
  border: "1px solid rgba(0,0,0,0.05)"
};

const reviewsTitleStyle = {
  fontSize: "1.4rem",
  fontWeight: "600",
  marginBottom: "8px",
  color: "#2c3e50"
};

const reviewsSubtitleStyle = {
  fontSize: "0.95rem",
  color: "#7f8c8d",
  marginBottom: "25px"
};

const emptyReviewsStyle = {
  textAlign: "center",
  padding: "50px 20px",
  color: "#7f8c8d"
};

const emptyIconStyle = {
  fontSize: "3rem",
  marginBottom: "15px"
};

const emptyTitleStyle = {
  fontSize: "1.3rem",
  marginBottom: "10px",
  color: "#2c3e50"
};

const emptyTextStyle = {
  fontSize: "1rem",
  lineHeight: "1.5"
};

const reviewsListStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "20px"
};

const reviewItemStyle = {
  background: "#f8f9fa",
  padding: "20px",
  borderRadius: "15px",
  border: "1px solid #e9ecef"
};

const reviewHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  marginBottom: "15px"
};

const reviewerStyle = {
  display: "flex",
  alignItems: "center",
  gap: "12px"
};

const avatarStyle = {
  width: "40px",
  height: "40px",
  background: "#3498db",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "1.2rem"
};

const reviewerNameStyle = {
  fontWeight: "600",
  color: "#2c3e50"
};

const reviewDateStyle = {
  fontSize: "0.8rem",
  color: "#7f8c8d"
};

const reviewStatsStyle = {
  textAlign: "left"
};

const reviewRatingStyle = {
  fontSize: "1.1rem"
};

const reviewCommentStyle = {
  fontSize: "1rem",
  lineHeight: "1.6",
  color: "#2c3e50",
  marginBottom: "15px",
  fontStyle: "italic",
  background: "white",
  padding: "15px",
  borderRadius: "10px",
  borderRight: "4px solid #3498db"
};

const reviewDetailsStyle = {
  display: "flex",
  gap: "15px",
  flexWrap: "wrap"
};

const detailItemStyle = {
  fontSize: "0.85rem",
  color: "#7f8c8d",
  background: "white",
  padding: "5px 12px",
  borderRadius: "15px",
  border: "1px solid #e9ecef"
};

// إضافة الأنيميشن
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  textarea:focus {
    border-color: #3498db !important;
    box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1) !important;
  }
`;
document.head.appendChild(styleSheet);