// src/components/CraftsmanCard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../api/supabaseClient";

const CraftsmanCard = ({ craftsman }) => {
  const navigate = useNavigate();
  const [ratingCount, setRatingCount] = useState(0);

  // جلب عدد التقييمات
  useEffect(() => {
    const fetchRatingCount = async () => {
      try {
        const { data, error } = await supabase
          .from("ratings")
          .select("id", { count: "exact" })
          .eq("craftsman_id", craftsman.id);

        if (error) {
          console.error("خطأ عند جلب عدد التقييمات:", error.message);
        } else {
          setRatingCount(data.length);
        }
      } catch (err) {
        console.error("fetchRatingCount error:", err);
      }
    };

    fetchRatingCount();
  }, [craftsman.id]);

  return (
    <div
      style={{
        backgroundColor: "#fff",
        borderRadius: "10px",
        padding: "15px",
        boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
        textAlign: "right",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <img
        src={craftsman.avatar_url || "https://via.placeholder.com/100?text=No+Image"} // ✅ التعديل هنا
        alt={craftsman.full_name}
        style={{
          width: "100px",
          height: "100px",
          borderRadius: "50%",
          objectFit: "cover",
          marginBottom: "10px",
        }}
      />
      <h3 style={{ margin: "5px 0", color: "#333" }}>{craftsman.full_name}</h3>
      <p style={{ fontSize: "14px", color: "#666", marginBottom: "10px" }}>
        {craftsman.description}
      </p>
      <p style={{ fontSize: "14px", color: "#6CA0DC", marginBottom: "10px" }}>
        {ratingCount} ⭐
      </p>
      {/* زر عرض الملف الشخصي */}
      <button
        onClick={() => navigate(`/craftsman/${craftsman.id}`)}
        style={{
          backgroundColor: "#6CA0DC",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          padding: "8px 12px",
          cursor: "pointer",
          width: "100%",
          fontSize: "14px",
        }}
      >
        عرض الملف الشخصي
      </button>
    </div>
  );
};

export default CraftsmanCard;