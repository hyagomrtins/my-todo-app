import React from "react";
import { NavLink } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";

const navItems = [
  { to: "/dashboard", label: "Painel", icon: "🏠" },
  { to: "/tasks", label: "Tarefas", icon: "📋" },
  { to: "/categories", label: "Categorias", icon: "🏷️" },
  { to: "/notifications", label: "Notificações", icon: "🔔" },
  { to: "/settings", label: "Configurações", icon: "⚙️" },
];

export default function Sidebar() {
  const { user } = useAuthStore();

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        <div className="sidebar-section-title">Menu Principal</div>
        {navItems.map((item) => (
          <NavLink 
            key={item.to} 
            to={item.to} 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-link-icon">{item.icon}</span>
            <span className="sidebar-link-text">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {user && (
        <div style={{ position: 'absolute', bottom: '24px', left: '16px', right: '16px', padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-500), var(--purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 'bold' }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '14px', fontWeight: '600', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{user.name}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{user.email}</div>
          </div>
        </div>
      )}
    </aside>
  );
}
