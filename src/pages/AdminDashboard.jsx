// src/components/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import { supabase } from "../api/supabaseClient";

export default function AdminDashboard() {
  const [paymentsData, setPaymentsData] = useState([]);
  const [disputes, setDisputes] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // حالات نافذة فك النزاع المستقلة للمدير
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [resolutionNote, setResolutionNote] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1️⃣ جلب الحجوزات
      const { data: bookingsData } = await supabase.from("bookings").select("*").order("created_at", { ascending: false });
      setPaymentsData(bookingsData || []);

      // 2️⃣ جلب النزاعات الفعلية المرسلة من المستخدمين
      const { data: disputesData } = await supabase.from("disputes").select("*").order("created_at", { ascending: false });
      setDisputes(disputesData || []);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openResolutionModal = (dispute) => {
    setSelectedDispute(dispute);
    setResolutionNote("");
    setIsModalOpen(true);
  };

  // إصدار الحكم النهائي وحفظه في السيرفر
  const handleFinalDecision = async (decisionType) => {
    if (!selectedDispute) return;

    let decisionText = decisionType === "refund" ? "↩️ حُكم لصالح الزبون (إرجاع المبلغ)" : "💸 حُكم لصالح الحرفي (صرف المستحقات)";

    // تحديث قاعدة البيانات Supabase فوراً
    const { error } = await supabase
      .from("disputes")
      .update({ status: "resolved", admin_decision: `${decisionText} | ملاحظة: ${resolutionNote}` })
      .eq("id", selectedDispute.id);

    if (error) {
      alert("فشل تحديث النزاع في السيرفر: " + error.message);
    } else {
      alert(`⚖️ تم إصدار الحكم بنجاح!\nيجب التواصل مع الشاكي على: ${selectedDispute.reporter_contact} لإبلاغه.`);
      fetchDashboardData(); // إعادة تحديث اللوحة
      setIsModalOpen(false);
    }
  };

  if (loading) return <div style={{ textAlign: "center", padding: "50px", fontWeight: "bold" }}>🔄 جاري تحميل لوحة التحكم الذكية...</div>;

  return (
    <div style={dashboardContainer}>
      <h2>📊 لوحة تحكم الإدارة الشاملة</h2>
      <p>مراقبة العمولات المالية والتحكيم بين المستخدمين</p>

      {/* 🚨 قسم تتبع النزاعات الواردة من صفحات الحرفيين */}
      <h3 style={{ color: "#c0392b", marginTop: "30px" }}>⚖️ النزاعات المستلمة من المستخدمين قيد المراجعة</h3>
      <div style={tableWrapper}>
        <table style={tableStyle}>
          <thead>
            <tr style={{ background: "#c0392b" }}>
              <th style={thStyle}>الطرف الشاكي</th>
              <th style={thStyle}>وسيلة الاتصال (بريد/هاتف)</th>
              <th style={thStyle}>المشتكى به</th>
              <th style={thStyle}>تفاصيل المشكلة</th>
              <th style={thStyle}>الوضعية والتحكم</th>
            </tr>
          </thead>
          <tbody>
            {disputes.length === 0 ? (
              <tr><td colSpan="5" style={{ textAlign: "center", padding: "20px", color: "#27ae60" }}>✅ لا توجد شكاوى أو نزاعات حالياً.</td></tr>
            ) : (
              disputes.map((disp) => (
                <tr key={disp.id} style={trStyle}>
                  <td style={tdStyle}>{disp.reporter_name}</td>
                  <td style={{ ...tdStyle, color: "#2980b9", fontWeight: "bold" }}>{disp.reporter_contact}</td>
                  <td style={tdStyle}>{disp.against_name}</td>
                  <td style={{ ...tdStyle, fontSize: "0.9rem", maxWidth: "250px" }}>{disp.reason}</td>
                  <td style={tdStyle}>
                    {disp.status === "open" ? (
                      <button onClick={() => openResolutionModal(disp)} style={actionBtnStyle}>
                        دراسة وفك النزاع إصدار حكم ⚖️
                      </button>
                    ) : (
                      <span style={{ color: "#27ae60", fontWeight: "bold" }}>{disp.admin_decision}</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* النافذة المنبثقة لإصدار الحكم الإداري */}
      {isModalOpen && selectedDispute && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h3>⚖️ دراسة النزاع وإصدار القرار الإداري</h3>
            <p><strong>الشاكي:</strong> {selectedDispute.reporter_name} ({selectedDispute.reporter_contact})</p>
            <p><strong>المشتكى به:</strong> {selectedDispute.against_name}</p>
            <p style={{ background: "#f8f9fa", padding: "10px", borderRadius: "5px" }}><strong>المشكلة:</strong> {selectedDispute.reason}</p>
            
            <textarea 
              placeholder="اكتب رسالة الحكم أو الملاحظات التي ستصل للطرفين هنا..." 
              style={textareaStyle} 
              value={resolutionNote} 
              onChange={(e) => setResolutionNote(e.target.value)} 
            />
            
            <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
              <button onClick={() => handleFinalDecision("refund")} style={{ ...decisionBtn, background: "#d9534f" }}>↩️ حكم للزبون</button>
              <button onClick={() => handleFinalDecision("payout")} style={{ ...decisionBtn, background: "#5cb85c" }}>💸 حكم للحرفي</button>
              <button onClick={() => setIsModalOpen(false)} style={{ ...decisionBtn, background: "#777" }}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// التنسيقات الثابتة
const dashboardContainer = { padding: "30px", direction: "rtl", fontFamily: "sans-serif", backgroundColor: "#f4f6f9", minHeight: "100vh" };
const tableWrapper = { background: "#fff", borderRadius: "10px", boxShadow: "0 4px 10px rgba(0,0,0,0.05)", overflow: "hidden" };
const tableStyle = { width: "100%", borderCollapse: "collapse", textAlign: "right" };
const thStyle = { color: "#fff", padding: "12px", fontWeight: "600" };
const trStyle = { borderBottom: "1px solid #dee2e6" };
const tdStyle = { padding: "12px", color: "#495057" };
const actionBtnStyle = { background: "#c0392b", color: "#fff", border: "none", padding: "6px 14px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" };
const modalOverlayStyle = { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 };
const modalContentStyle = { background: "#fff", padding: "25px", borderRadius: "12px", maxWidth: "550px", width: "100%" };
const textareaStyle = { width: "100%", height: "80px", marginTop: "10px", padding: "10px", boxSizing: "border-box" };
const decisionBtn = { color: "#fff", border: "none", padding: "10px 15px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" };