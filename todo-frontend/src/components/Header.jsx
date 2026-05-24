import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";
import NotificationBell from "./NotificationBell";

export default function Header() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-left">
        <Link to="/dashboard" className="header-logo">
          <span className="header-logo-icon">🚀</span> Todo Premium
        </Link>
      </div>
      
      <div className="header-right">
        {user && (
          <>
            <NotificationBell />
            <div className="header-user">
              Olá, <span>{user.name}</span>
            </div>
            <button className="header-logout-btn" onClick={handleLogout}>
              Sair
            </button>
          </>
        )}
      </div>
    </header>
  );
}
