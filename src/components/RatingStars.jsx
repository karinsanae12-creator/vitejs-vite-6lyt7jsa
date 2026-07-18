// src/components/RatingStars.jsx
import { useEffect, useState } from "react";
import { supabase } from "../api/supabaseClient";

export default function RatingStars({ craftsmanId, currentUser }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [ratings, setRatings] = useState([]);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [recentRatings, setRecentRatings] = useState(0);

  // جلب التقييمات عند فتح الصفحة
  useEffect(() => {
    if (!craftsmanId) return;

    const fetchRatings = async () => {
      const { data, error } = await supabase
        .from("ratings")
        .select("id, rating, comment, user_id, created_at")
        .eq("craftsman_id", craftsmanId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("خطأ في جلب التقييمات:", error.message);
      } else {
        setRatings(data);
        
        // حساب متوسط التقييم
        if (data.length > 0) {
          const avg = data.reduce((sum, r) => sum + r.rating, 0) / data.length;
          setAverageRating(avg.toFixed(1));
          
          // عدد التقييمات في آخر 30 يوم
          const monthAgo = new Date();
          monthAgo.setDate(monthAgo.getDate() - 30);
          const recent = data.filter(r => new Date(r.created_at) > monthAgo);
          setRecentRatings(recent.length);
        }
      }
    };

    fetchRatings();
  }, [craftsmanId]);

  // إضافة تقييم جديد
  const handleRating = async (value) => {
    if (!currentUser) {
      alert("🔒 سجل الدخول لتقييم الحرفي وساعد الآخرين في اختيار الأفضل!");
      return;
    }

    setRating(value);

    const { error } = await supabase.from("ratings").insert([
      {
        craftsman_id: craftsmanId,
        user_id: currentUser.id,
        rating: value,
        comment,
      },
    ]);

    if (error) {
      console.error("خطأ أثناء الحفظ:", error.message);
      alert("⚠ تعذر حفظ التقييم - حاول مرة أخرى!");
    } else {
      setRatings([...ratings, { rating: value, comment, user_id: currentUser.id }]);
      setComment("");
      
      // تأثير نفسي: شكر مع تحفيز
      setTimeout(() => {
        alert(`🎉 شكراً لتقييمك! 
        
تقييمك يساعد أكثر من 100 عميل محتمل على اتخاذ القرار الصحيح! 🏆`);
      }, 300);
    }
  };

  // نجوم تفاعلية مع تأثيرات
  const renderStars = (count, size = 28) => {
    return "⭐".repeat(count) + "☆".repeat(5 - count);
  };

  return (
    <div
      style={{
        background: "linear-gradient(135deg, #fff 0%, #f8f9fa 100%)",
        padding: 30,
        borderRadius: 20,
        boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
        marginTop: 25,
        border: "1px solid rgba(255,255,255,0.2)",
        position: "relative"
      }}
    >
      
      {/* 🏆 شارة التميز */}
      <div style={badgeStyle}>
        ⭐ نظام التقييم الموثوق
      </div>

      {/* 📊 رأسية التقييم مع إحصائيات محفزة */}
      <div style={headerStyle}>
        <h3 style={titleStyle}>آراء العملاء</h3>
        
        {ratings.length > 0 && (
          <div style={statsStyle}>
            <div style={statItemStyle}>
              <span style={statNumberStyle}>{averageRating}</span>
              <span style={statLabelStyle}>متوسط التقييم</span>
            </div>
            <div style={statItemStyle}>
              <span style={statNumberStyle}>{ratings.length}</span>
              <span style={statLabelStyle}>تقييم</span>
            </div>
            {recentRatings > 0 && (
              <div style={statItemStyle}>
                <span style={statNumberStyle}>+{recentRatings}</span>
                <span style={statLabelStyle}>هذا الشهر</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 🎯 رسالة تحفيزية */}
      <div style={motivationStyle}>
        {ratings.length === 0 ? (
          "🎊 كن أول من يقيم هذا الحرفي وساعد المجتمع في التعرف على جودة العمل!"
        ) : (
          `🏅 انضم إلى ${ratings.length} عميل وشاركنا رأيك - تجربتك تهم الجميع!`
        )}
      </div>

      {/* ⭐ نظام النجوم التفاعلي */}
      <div style={starsContainerStyle}>
        <p style={starsLabelStyle}>كيف تقيم جودة العمل؟</p>
        
        <div style={starsWrapperStyle}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => handleRating(star)}
              onMouseEnter={() => setHoveredStar(star)}
              onMouseLeave={() => setHoveredStar(0)}
              style={{
                ...starStyle,
                ...(star <= (hoveredStar || rating) ? activeStarStyle : {}),
                transform: star <= (hoveredStar || rating) ? "scale(1.2)" : "scale(1)"
              }}
            >
              {star <= (hoveredStar || rating) ? "⭐" : "☆"}
            </button>
          ))}
        </div>
        
        <div style={ratingLabelsStyle}>
          <span>🟊 سيء</span>
          <span>🟊🟊 مقبول</span>
          <span>🟊🟊🟊 جيد</span>
          <span>🟊🟊🟊🟊 ممتاز</span>
          <span>🟊🟊🟊🟊🟊 رائع</span>
        </div>
      </div>

      {/* 💬 خانة التعليق المحسنة */}
      <div style={commentSectionStyle}>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="✍ شاركنا تجربتك... ما الذي أعجبك في العمل؟ 
(التعليقات تزيد ثقة العملاء بنسبة 80%!)"
          style={commentInputStyle}
          maxLength={200}
        />
        <div style={charCountStyle}>
          {comment.length}/200 ⏱
        </div>
      </div>

      {/* 📝 عرض التقييمات بتصميم جذاب */}
      <div style={ratingsContainerStyle}>
        <h4 style={ratingsTitleStyle}>
          📋 آراء العملاء ({ratings.length})
          {recentRatings > 0 && (
            <span style={recentBadgeStyle}> +{recentRatings} جديد</span>
          )}
        </h4>

        {ratings.length === 0 ? (
          <div style={emptyRatingsStyle}>
            <div style={emptyIconStyle}>📝</div>
            <p style={emptyTextStyle}>
              لا توجد تقييمات بعد... <br/>
              <strong>كن أول من يشارك تجربته!</strong>
            </p>
          </div>
        ) : (
          <div style={ratingsListStyle}>
            {ratings.slice(0, 5).map((r, index) => (
              <div
                key={r.id || index}
                style={{
                  ...ratingItemStyle,
                  animationDelay: `${index * 0.1}s`
                }}
              >
                <div style={ratingHeaderStyle}>
                  <div style={starsRatingStyle}>
                    {renderStars(r.rating, 20)}
                    <span style={ratingNumberStyle}>({r.rating}.0)</span>
                  </div>
                  <div style={ratingDateStyle}>
                    {r.created_at ? "🕐 حديث" : "🕐 الآن"}
                  </div>
                </div>
                
                {r.comment && (
                  <p style={commentTextStyle}>
                    " {r.comment} "
                  </p>
                )}
                
                <div style={clientTagStyle}>
                  👤 عميل سابق
                </div>
              </div>
            ))}
            
            {ratings.length > 5 && (
              <div style={moreRatingsStyle}>
                +{ratings.length - 5} تقييم إضافي...
              </div>
            )}
          </div>
        )}
      </div>

      
      </div>
   
  );
}

// 🎨 الأنماط المحسنة
const badgeStyle = {
  position: "absolute",
  top: -10,
  left: "50%",
  transform: "translateX(-50%)",
  background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)",
  color: "#fff",
  padding: "8px 16px",
  borderRadius: 20,
  fontSize: "0.8rem",
  fontWeight: "bold",
  boxShadow: "0 4px 12px rgba(255, 215, 0, 0.3)"
};

const headerStyle = {
  textAlign: "center",
  marginBottom: 20
};

const titleStyle = {
  color: "#2c3e50",
  fontSize: "1.8rem",
  fontWeight: "700",
  marginBottom: 15,
  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent"
};

const statsStyle = {
  display: "flex",
  justifyContent: "center",
  gap: 25,
  marginBottom: 15
};

const statItemStyle = {
  textAlign: "center"
};

const statNumberStyle = {
  display: "block",
  fontSize: "1.8rem",
  fontWeight: "bold",
  color: "#27ae60"
};

const statLabelStyle = {
  display: "block",
  fontSize: "0.8rem",
  color: "#7f8c8d",
  marginTop: 5
};

const motivationStyle = {
  background: "linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)",
  color: "white",
  padding: 15,
  borderRadius: 12,
  textAlign: "center",
  marginBottom: 20,
  fontSize: "0.95rem",
  fontWeight: "500",
  lineHeight: 1.5
};

const starsContainerStyle = {
  textAlign: "center",
  marginBottom: 25
};

const starsLabelStyle = {
  color: "#2c3e50",
  marginBottom: 15,
  fontWeight: "600",
  fontSize: "1.1rem"
};

const starsWrapperStyle = {
  display: "flex",
  justifyContent: "center",
  gap: 8,
  marginBottom: 15
};

const starStyle = {
  fontSize: 42,
  cursor: "pointer",
  border: "none",
  background: "transparent",
  transition: "all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
  filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.1))"
};

const activeStarStyle = {
  filter: "drop-shadow(0 6px 12px rgba(255, 215, 0, 0.4))"
};

const ratingLabelsStyle = {
  display: "flex",
  justifyContent: "space-between",
  fontSize: "0.75rem",
  color: "#7f8c8d",
  maxWidth: 400,
  margin: "0 auto"
};

const commentSectionStyle = {
  marginBottom: 25
};

const commentInputStyle = {
  width: "100%",
  padding: 15,
  borderRadius: 12,
  border: "2px solid #e9ecef",
  marginBottom: 8,
  fontFamily: "inherit",
  fontSize: "1rem",
  lineHeight: 1.5,
  resize: "vertical",
  minHeight: 80,
  transition: "all 0.3s ease",
  background: "rgba(255,255,255,0.8)"
};

const charCountStyle = {
  textAlign: "right",
  fontSize: "0.8rem",
  color: "#7f8c8d"
};

const ratingsContainerStyle = {
  marginTop: 25
};

const ratingsTitleStyle = {
  color: "#2c3e50",
  marginBottom: 15,
  fontSize: "1.2rem",
  fontWeight: "600"
};

const recentBadgeStyle = {
  background: "#e74c3c",
  color: "white",
  padding: "2px 8px",
  borderRadius: 10,
  fontSize: "0.7rem",
  marginLeft: 8
};

const emptyRatingsStyle = {
  textAlign: "center",
  padding: 40,
  color: "#7f8c8d",
  background: "rgba(0,0,0,0.02)",
  borderRadius: 12
};

const emptyIconStyle = {
  fontSize: "3rem",
  marginBottom: 15
};

const emptyTextStyle = {
  lineHeight: 1.6
};

const ratingsListStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 15
};

const ratingItemStyle = {
  background: "rgba(255,255,255,0.9)",
  padding: 20,
  borderRadius: 12,
  border: "1px solid rgba(0,0,0,0.05)",
  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
  animation: "fadeInUp 0.5s ease-out",
  opacity: 0,
  animationFillMode: "forwards"
};

const ratingHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 10
};

const starsRatingStyle = {
  display: "flex",
  alignItems: "center",
  gap: 8
};

const ratingNumberStyle = {
  color: "#27ae60",
  fontWeight: "bold",
  fontSize: "0.9rem"
};

const ratingDateStyle = {
  color: "#7f8c8d",
  fontSize: "0.8rem"
};

const commentTextStyle = {
  color: "#2c3e50",
  fontStyle: "italic",
  lineHeight: 1.6,
  margin: "10px 0",
  padding: "0 10px"
};

const clientTagStyle = {
  background: "rgba(116, 185, 255, 0.1)",
  color: "#0984e3",
  padding: "4px 8px",
  borderRadius: 6,
  fontSize: "0.7rem",
  fontWeight: "500",
  display: "inline-block"
};

const moreRatingsStyle = {
  textAlign: "center",
  color: "#7f8c8d",
  fontSize: "0.9rem",
  padding: 15,
  background: "rgba(0,0,0,0.02)",
  borderRadius: 8
};

const tipStyle = {
  background: "linear-gradient(135deg, #ffeaa7 0%, #fab1a0 100%)",
  padding: 12,
  borderRadius: 10,
  marginTop: 20,
  fontSize: "0.85rem",
  color: "#2d3436",
  textAlign: "center",
  border: "1px solid rgba(253, 203, 110, 0.3)"
};

// إضافة الأنيميشن
const styles = `
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(15px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
`;

const styleSheet = document.createElement("style");
styleSheet.innerText = styles;
document.head.appendChild(styleSheet);