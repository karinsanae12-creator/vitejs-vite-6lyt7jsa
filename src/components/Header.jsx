import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom"; 
import { supabase } from "../api/supabaseClient"; 
import LoginModal from "./LoginModal"; 

const headerStyles = {
  container: {
    background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
    borderBottom: '2px solid rgba(255,255,255,0.1)',
    padding: '14px 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    boxShadow: '0 4px 30px rgba(0,0,0,0.3)',
    backdropFilter: 'blur(20px)',
    backgroundColor: 'rgba(15, 12, 41, 0.95)',
    position: 'sticky',
    top: 0,
    zIndex: 50,
  },
  leftSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '30px',
  },
  rightSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    textDecoration: 'none',
    cursor: 'pointer',
  },
  logoText: {
    fontSize: '28px',
    fontWeight: '900',
    color: '#ffffff',
    textShadow: '0 0 20px rgba(99, 102, 241, 0.3)',
    letterSpacing: '1px',
  },
  logoImage: {
    height: '40px',
    width: '40px',
    objectFit: 'contain',
    filter: 'brightness(0) invert(1)',
  },
  registerButton: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    padding: '10px 24px',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
    transition: 'all 0.3s ease',
    letterSpacing: '0.5px',
  },
  loginButton: {
    background: 'linear-gradient(135deg, #f093fb, #f5576c)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    padding: '10px 28px',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(245, 87, 108, 0.3)',
    transition: 'all 0.3s ease',
    letterSpacing: '0.5px',
  },
  logoutButton: {
    background: 'linear-gradient(135deg, #4facfe, #00f2fe)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    padding: '10px 24px',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(79, 172, 254, 0.3)',
    transition: 'all 0.3s ease',
    letterSpacing: '0.5px',
  },
  adminButton: {
    background: 'linear-gradient(135deg, #fa709a, #fee140)',
    border: 'none',
    borderRadius: '12px',
    padding: '4px',
    boxShadow: '0 8px 25px rgba(250, 112, 154, 0.4)',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
  },
  adminButtonInner: {
    background: 'rgba(15, 12, 41, 0.8)',
    borderRadius: '10px',
    padding: '8px 20px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: '#ffffff',
    fontWeight: '700',
    fontSize: '14px',
    transition: 'all 0.3s ease',
    letterSpacing: '0.5px',
  },
};

export default function Header() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [userEmail, setUserEmail] = useState(null);
  const [isAdminHovered, setIsAdminHovered] = useState(false);
  const navigate = useNavigate();

  const ADMIN_EMAIL = "karinsanae12@gmail.com";

  useEffect(() => {
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) setUserEmail(user.email);
    };
    getCurrentUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleAdminAccess = () => {
    const accessKey = prompt("🔒 يرجى إدخال رمز التحقق الخاص بالمسؤول:");
    
    if (accessKey === "admin" && userEmail === ADMIN_EMAIL) {
      navigate("/admin-dashboard");
    } else if (userEmail !== ADMIN_EMAIL) {
      alert("🚫 عذراً، هذا البريد الإلكتروني غير مسجل كمسؤول في النظام!");
    } else {
      alert("❌ رمز التحقق غير صحيح! تم رفض الدخول.");
    }
  };

  const adminButtonStyle = {
    ...headerStyles.adminButton,
    transform: isAdminHovered ? 'scale(1.05)' : 'scale(1)',
    boxShadow: isAdminHovered 
      ? '0 8px 35px rgba(250, 112, 154, 0.6)' 
      : '0 8px 25px rgba(250, 112, 154, 0.4)',
  };

  const adminButtonInnerStyle = {
    ...headerStyles.adminButtonInner,
    background: isAdminHovered 
      ? 'rgba(15, 12, 41, 0.5)' 
      : 'rgba(15, 12, 41, 0.8)',
  };

  return (
    <header style={headerStyles.container}>
      
      {/* القسم الأيسر: الشعار + زر التسجيل */}
      <div style={headerStyles.leftSection}>
        {/* الشعار */}
        <Link to="/" style={headerStyles.logoContainer}>
          <img 
            src="/logo.png" 
            alt="الحرفي" 
            style={headerStyles.logoImage}
            onError={(e) => e.target.style.display='none'}
          />
          <span style={headerStyles.logoText}>الحرفي</span>
        </Link>

        {/* زر التسجيل كحرفي/زبون */}
        {!userEmail && (
          <Link to="/register">
            <button 
              style={headerStyles.registerButton}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.05)';
                e.currentTarget.style.boxShadow = '0 6px 25px rgba(102, 126, 234, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.3)';
              }}
            >
              تسجيل كحرفي / زبون
            </button>
          </Link>
        )}
      </div>

      {/* القسم الأيمن: زر تسجيل الدخول + زر لوحة التحكم */}
      <div style={headerStyles.rightSection}>
        {/* زر لوحة التحكم الإدارية */}
        {userEmail === ADMIN_EMAIL && (
          <button 
            onClick={handleAdminAccess}
            onMouseEnter={() => setIsAdminHovered(true)}
            onMouseLeave={() => setIsAdminHovered(false)}
            style={adminButtonStyle}
          >
            <span style={adminButtonInnerStyle}>
              <span style={{ 
                background: 'linear-gradient(135deg, #fa709a, #fee140)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontSize: '18px'
              }}>◆</span>
              لوحة التحكم
              <span style={{ 
                display: 'flex', 
                gap: '3px',
                alignItems: 'center'
              }}>
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: isAdminHovered ? '#4ade80' : '#94a3b8',
                  animation: isAdminHovered ? 'pulse 1.5s infinite' : 'none',
                }}></span>
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: isAdminHovered ? '#4ade80' : '#94a3b8',
                  animation: isAdminHovered ? 'pulse 1.5s infinite 0.5s' : 'none',
                }}></span>
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: isAdminHovered ? '#4ade80' : '#94a3b8',
                  animation: isAdminHovered ? 'pulse 1.5s infinite 1s' : 'none',
                }}></span>
              </span>
            </span>
          </button>
        )}

        {/* زر تسجيل الدخول / تسجيل الخروج */}
        {!userEmail ? (
          <button
            onClick={() => setIsLoginOpen(true)}
            style={headerStyles.loginButton}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.05)';
              e.currentTarget.style.boxShadow = '0 6px 25px rgba(245, 87, 108, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(245, 87, 108, 0.3)';
            }}
          >
            تسجيل الدخول
          </button>
        ) : (
          <button
            onClick={async () => { await supabase.auth.signOut(); }}
            style={headerStyles.logoutButton}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.05)';
              e.currentTarget.style.boxShadow = '0 6px 25px rgba(79, 172, 254, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(79, 172, 254, 0.3)';
            }}
          >
            تسجيل الخروج
          </button>
        )}
      </div>

      {/* نافذة تسجيل الدخول */}
      {isLoginOpen && <LoginModal onClose={() => setIsLoginOpen(false)} />}

      {/* أنيميشن النبض */}
      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.4; transform: scale(0.8); }
          }
        `}
      </style>
    </header>
  );
}