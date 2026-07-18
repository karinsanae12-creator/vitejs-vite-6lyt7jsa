import React, { useState, useEffect } from "react";
import { supabase } from "../api/supabaseClient";

const GalleryUploader = ({ craftsmanId }) => {
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [profileId, setProfileId] = useState(null);
  const [hoveredImage, setHoveredImage] = useState(null);

  // جلب المستخدم الحالي و profile_id
  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile, error } = await supabase 
        .from("craftsman_profiles") 
        .select("id, full_name") 
        .eq("user_id", user.id) 
        .single(); 
      
      if (error) {
        console.error("خطأ عند جلب ملف الحرفي:", error.message);
      } else {
        setProfileId(profile.id);
      }
    };
    fetchProfile();
  }, []);

  // جلب الصور عند تحميل الصفحة
  useEffect(() => {
    const fetchImages = async () => {
      const { data, error } = await supabase
        .from("craftsman_gallery")
        .select("*")
        .eq("craftsman_id", craftsmanId)
        .order("created_at", { ascending: false });

      if (error) console.error("خطأ عند جلب الصور:", error.message);
      else setImages(data || []);
    };
    fetchImages();
  }, [craftsmanId]);

  // رفع صورة جديدة (الحرفي صاحب المعرض فقط)
  const handleUpload = async (event) => {
    if (profileId !== craftsmanId) {
      return alert("🚫 فقط الحرفي صاحب المعرض يمكنه رفع الصور!");
    }

    try {
      setUploading(true);
      const file = event.target.files[0];
      if (!file) return;

      // تأثير نفسي: تحقق من جودة الصورة
      if (file.size > 5 * 1024 * 1024) {
        alert("📸 للحصول على أفضل جودة، ننصح باستخدام صور بحجم أقل من 5MB");
        return;
      }

      const filePath = `${craftsmanId}/${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("craftsman_gallery")
        .upload(filePath, file, { cacheControl: "3600", upsert: true });
      
      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("craftsman_gallery")
        .getPublicUrl(filePath);

      const { data: newRow, error: dbError } = await supabase
        .from("craftsman_gallery")
        .insert({
          craftsman_id: craftsmanId,
          storage_path: publicUrl
        })
        .select()
        .single();

      if (dbError) throw dbError;

      setImages([newRow, ...images]);
      
      // تأثير نفسي: تأكيد النجاح مع تحفيز
      setTimeout(() => {
        alert(`🎉 تمت الإضافة بنجاح! 
        
كل صورة جديدة تزيد من ثقة العملاء وتضاعف فرصك في الحصول على مشاريع أكثر!`);
      }, 100);

    } catch (err) {
      console.error("خطأ:", err.message);
      alert("⚠ حدث خطأ أثناء رفع الصورة. حاول مرة أخرى أو جرب صورة مختلفة.");
    } finally {
      setUploading(false);
    }
  };

  // اختيار الصورة للحذف (الحرفي صاحب المعرض فقط)
  const toggleSelectImage = (id) => {
    if (profileId !== craftsmanId) return;
    if (selectedImages.includes(id)) {
      setSelectedImages(selectedImages.filter((imgId) => imgId !== id));
    } else {
      setSelectedImages([...selectedImages, id]);
    }
  };

  // حذف الصور المحددة
  const handleDeleteSelected = async () => {
    if (profileId !== craftsmanId) return;
    if (selectedImages.length === 0) return alert("📍 اختر الصور التي ترغب في حذفها أولاً!");

    // تأثير نفسي: تأكيد الحذف مع تذكير بالقيمة
    const confirmDelete = window.confirm(
      `🧐 هل أنت متأكد من حذف ${selectedImages.length} صورة؟\n\n` +
      ` تذكر: كل صورة تمثل فرصة لجذب عملاء جدد!\n` +
      `يمكنك استبدالها بصور أحدث تعكس تطور مهاراتك.`
    );

    if (!confirmDelete) return;

    try {
      for (let id of selectedImages) {
        const image = images.find((img) => img.id === id);
        if (!image) continue;
        const path = image.storage_path.split("/").slice(-2).join("/");
        const { error: removeError } = await supabase.storage
          .from("craftsman_gallery")
          .remove([path]);
        if (removeError) console.error("خطأ عند حذف من التخزين:", removeError.message);
        await supabase.from("craftsman_gallery").delete().eq("id", id);
      }
      setImages(images.filter((img) => !selectedImages.includes(img.id)));
      setSelectedImages([]);
      
      // تأثير نفسي: تأكيد مع تحفيز للتطوير
      alert("✅ تم الحذف بنجاح! هذه فرصة رائعة لإضافة أعمال أحدث تعبر عن تطورك المهني 🚀");

    } catch (err) {
      console.error("خطأ عند حذف الصور:", err.message);
      alert("⚠ لم يتم حذف بعض الصور، حاول مرة أخرى.");
    }
  };

  // تنزيل الصورة (الحرفي صاحب المعرض فقط)
  const handleDownload = async (url) => {
    if (profileId !== craftsmanId) return;
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = url.split("/").pop();
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("خطأ عند التنزيل:", err);
      alert("📥 تعذر تنزيل الصورة حالياً. حاول مرة أخرى!");
    }
  };

  return (
    <div style={containerStyle}>
      
      {/* 🎯 عنوان المعرض مع رسالة تحفيزية */}
      <div style={headerStyle}>
        <h2 style={titleStyle}>🎨 معرض الإبداع</h2>
        <p style={subtitleStyle}>
          {profileId === craftsmanId 
            ? "هويتك البصرية تجذب العملاء - دع أعمالك تتحدث عنك" 
            : "شاهد روعة الإتقان في كل تفصيل 🏆"
          }
        </p>
      </div>

      {/* 📸 منطقة التحكم (للحرفي فقط) */}
      {profileId === craftsmanId && (
        <div style={controlPanelStyle}>
          <div style={uploadSectionStyle}>
            <label style={uploadBtnStyle}>
              {uploading ? (
                <div style={uploadingStyle}>
                  <div style={spinnerStyle}></div>
                  جاري رفع إبداعك...
                </div>
              ) : (
                "📸 أضف عملاً جديداً"
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleUpload}
                style={{ display: "none" }}
                disabled={uploading}
              />
            </label>
            
            {/* 💡 نصيحة تسويقية */}
            <div style={tipStyle}>
              💡 <strong>نصيحة احترافية:</strong> صور الأعمال عالية الجودة تزيد الطلبات بنسبة 70%
            </div>
          </div>

          {/* 🗑 زر الحذف (يظهر عند الاختيار) */}
          {selectedImages.length > 0 && (
            <div style={deleteSectionStyle}>
              <button onClick={handleDeleteSelected} style={deleteBtnStyle}>
                🗑 حذف {selectedImages.length} صورة مختارة
              </button>
              <div style={selectionTipStyle}>
                👆 يمكنك اختيار عدة صور لإدارتها معاً
              </div>
            </div>
          )}
        </div>
      )}

     

      {/* 🖼 شبكة الصور بتأثيرات بصرية */}
      <div style={galleryGridStyle}>
        {images.map((img, index) => (
          <div 
            key={img.id} 
            style={{
              ...imageCardStyle,
              ...(hoveredImage === img.id && imageCardHoverStyle),
              animationDelay: `${index * 0.1}s`
            }}
            onMouseEnter={() => setHoveredImage(img.id)}
            onMouseLeave={() => setHoveredImage(null)}
          >
            <img 
              src={img.storage_path} 
              alt="عمل إبداعي" 
              style={imageStyle}
              onClick={() => profileId === craftsmanId && handleDownload(img.storage_path)}
            />
            
            {/* تأثير hover */}
            {hoveredImage === img.id && (
              <div style={overlayStyle}>
                {profileId === craftsmanId ? "⬇ انقر للتنزيل" : "✨ إبداع متميز"}
              </div>
            )}
            
            {/* ✅ زر الاختيار (للحرفي فقط) */}
            {profileId === craftsmanId && (
              <div style={checkboxContainerStyle}>
                <input 
                  type="checkbox" 
                  checked={selectedImages.includes(img.id)} 
                  onChange={() => toggleSelectImage(img.id)} 
                  style={checkboxStyle}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 📝 رسالة عندما لا توجد صور */}
      {images.length === 0 && (
        <div style={emptyStateStyle}>
          <div style={emptyIconStyle}>🎨</div>
          <h3 style={emptyTitleStyle}>
            {profileId === craftsmanId ? "معرضك ينتظر إبداعاتك!" : "لم يضف الحرفي أعمالاً بعد"}
          </h3>
          <p style={emptyTextStyle}>
            {profileId === craftsmanId 
              ? "ابدأ برفع أول عمل لك وسنكون معك في رحلة النجاح خطوة بخطوة 🚀" 
              : "هذا الحرفي يهتم بالجودة والدقة - الأعمال القادمة تستحق الانتظار ⏳"
            }
          </p>
          {profileId === craftsmanId && (
            <div style={encouragementStyle}>
              <strong>🎯 تذكر:</strong> 90% من العملاء يقررون التعامل مع الحرفي بعد رؤية أعماله
            </div>
          )}
        </div>
      )}

      {/* 📊 عداد الإنجاز */}
      {images.length > 0 && (
        <div style={counterStyle}>
          <div style={counterItemStyle}>
            <span style={counterNumberStyle}>{images.length}</span>
            <span style={counterLabelStyle}>عمل مبدع</span>
          </div>
          {profileId === craftsmanId && (
            <div style={counterItemStyle}>
              <span style={counterNumberStyle}>{selectedImages.length}</span>
              <span style={counterLabelStyle}>محدد</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// 🎨 الأنماط المحسنة مع لمسات احترافية
const containerStyle = {
  textAlign: "center",
  marginTop: 30,
  padding: 30,
  background: "linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)",
  borderRadius: 20,
  boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
  border: "1px solid rgba(255,255,255,0.2)"
};

const headerStyle = {
  marginBottom: 30,
  textAlign: "center"
};

const titleStyle = {
  color: "#2c3e50",
  fontSize: "2.2rem",
  fontWeight: "700",
  marginBottom: 8,
  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent"
};

const subtitleStyle = {
  color: "#7f8c8d",
  fontSize: "1.1rem",
  fontWeight: "400",
  lineHeight: 1.5
};

const controlPanelStyle = {
  background: "rgba(255,255,255,0.9)",
  padding: 25,
  borderRadius: 16,
  marginBottom: 30,
  boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
  border: "1px solid rgba(0,0,0,0.04)"
};

const uploadSectionStyle = {
  marginBottom: 20
};

const uploadBtnStyle = {
  backgroundColor: "#27ae60",
  color: "#fff",
  padding: "14px 28px",
  borderRadius: 12,
  cursor: "pointer",
  fontWeight: "600",
  fontSize: "1.1rem",
  border: "none",
  transition: "all 0.3s ease",
  display: "inline-block",
  boxShadow: "0 6px 20px rgba(39, 174, 96, 0.3)"
};

const uploadingStyle = {
  display: "flex",
  alignItems: "center",
  gap: 10
};

const spinnerStyle = {
  width: 16,
  height: 16,
  border: "2px solid transparent",
  borderTop: "2px solid #fff",
  borderRadius: "50%",
  animation: "spin 1s linear infinite"
};

const tipStyle = {
  background: "linear-gradient(135deg, #ffeaa7 0%, #fab1a0 100%)",
  padding: "12px 16px",
  borderRadius: 10,
  marginTop: 15,
  fontSize: "0.9rem",
  color: "#2d3436",
  border: "1px solid rgba(253, 203, 110, 0.3)"
};

const deleteSectionStyle = {
  paddingTop: 20,
  borderTop: "1px solid rgba(0,0,0,0.1)"
};

const deleteBtnStyle = {
  backgroundColor: "#e74c3c",
  color: "#fff",
  padding: "12px 24px",
  borderRadius: 10,
  cursor: "pointer",
  fontWeight: "600",
  border: "none",
  transition: "all 0.3s ease",
  boxShadow: "0 4px 15px rgba(231, 76, 60, 0.3)"
};

const selectionTipStyle = {
  fontSize: "0.8rem",
  color: "#7f8c8d",
  marginTop: 8
};

const guestMessageStyle = {
  background: "linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)",
  color: "white",
  padding: 20,
  borderRadius: 12,
  marginBottom: 25,
  display: "flex",
  alignItems: "center",
  gap: 15,
  textAlign: "left"
};

const lockIconStyle = {
  fontSize: "2rem"
};

const galleryGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: 20,
  marginTop: 20
};

const imageCardStyle = {
  position: "relative",
  borderRadius: 16,
  overflow: "hidden",
  boxShadow: "0 6px 20px rgba(0,0,0,0.1)",
  transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
  cursor: "pointer",
  animation: "fadeInUp 0.6s ease-out",
  opacity: 0,
  animationFillMode: "forwards"
};

const imageCardHoverStyle = {
  transform: "translateY(-8px) scale(1.02)",
  boxShadow: "0 15px 40px rgba(0,0,0,0.15)"
};

const imageStyle = {
  width: "100%",
  height: 220,
  objectFit: "cover",
  transition: "all 0.3s ease"
};

const overlayStyle = {
  position: "absolute",
  bottom: 0,
  left: 0,
  right: 0,
  background: "linear-gradient(transparent, rgba(0,0,0,0.7))",
  color: "white",
  padding: "20px 10px 10px",
  fontSize: "0.9rem",
  fontWeight: "500"
};

const checkboxContainerStyle = {
  position: "absolute",
  top: 12,
  left: 12
};

const checkboxStyle = {
  width: 22,
  height: 22,
  cursor: "pointer",
  accentColor: "#e74c3c"
};

const emptyStateStyle = {
  padding: "60px 40px",
  background: "linear-gradient(135deg, #dfe6e9 0%, #b2bec3 100%)",
  borderRadius: 20,
  marginTop: 20,
  color: "#2d3436"
};

const emptyIconStyle = {
  fontSize: "4rem",
  marginBottom: 20
};

const emptyTitleStyle = {
  fontSize: "1.5rem",
  fontWeight: "600",
  marginBottom: 15
};

const emptyTextStyle = {
  fontSize: "1rem",
  lineHeight: 1.6,
  color: "#636e72",
  maxWidth: 500,
  margin: "0 auto"
};

const encouragementStyle = {
  background: "rgba(255,255,255,0.9)",
  padding: 15,
  borderRadius: 10,
  marginTop: 20,
  fontSize: "0.9rem",
  border: "1px solid rgba(0,0,0,0.1)"
};

const counterStyle = {
  display: "flex",
  justifyContent: "center",
  gap: 30,
  marginTop: 30,
  paddingTop: 20,
  borderTop: "1px solid rgba(0,0,0,0.1)"
};

const counterItemStyle = {
  textAlign: "center"
};

const counterNumberStyle = {
  display: "block",
  fontSize: "2rem",
  fontWeight: "700",
  color: "#2c3e50"
};

const counterLabelStyle = {
  display: "block",
  fontSize: "0.9rem",
  color: "#7f8c8d",
  marginTop: 5
};

// إضافة الأنيميشنز
const styles = `
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`;

// إضافة الأنيميشنز إلى head
const styleSheet = document.createElement("style");
styleSheet.innerText = styles;
document.head.appendChild(styleSheet);

export default GalleryUploader;