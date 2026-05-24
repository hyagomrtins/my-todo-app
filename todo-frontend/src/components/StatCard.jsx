import React from "react";

export default function StatCard({ title, value, icon, colorVariant = "blue" }) {
  return (
    <div className={`stat-card stat-card--${colorVariant}`}>
      <div className="stat-card-icon">{icon}</div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-title">{title}</div>
    </div>
  );
}
