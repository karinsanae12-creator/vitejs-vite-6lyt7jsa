// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header"; // 👈 استيراد الهيدر الجديد والذكي
import HomePage from "./pages/HomePage";
import RegisterPage from "./pages/RegisterPage";
import CraftsmanProfile from "./pages/CraftsmanProfile"; 
import BookingForm from "./pages/BookingForm"; 
import PaymentPage from "./pages/PaymentPage";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  return (
    <Router>
      <div style={{ direction: "rtl", minHeight: "100vh", backgroundColor: "#f9fafb" }}>
        
        {/* 🌟 الهيدر يوضع هنا ليكون ثابتاً في أعلى كل صفحات الموقع ويتحقق من حسابك تلقائياً */}
        <Header />

        {/* مسارات الصفحات (Routes) */}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/craftsman/:id" element={<CraftsmanProfile />} />
          <Route path="/booking/:craftsmanId" element={<BookingForm />} /> 
          <Route path="/payment/:id" element={<PaymentPage />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
        </Routes>
        
      </div>
    </Router>
  );
}

export default App;