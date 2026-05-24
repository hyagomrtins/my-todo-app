import React, { useEffect } from "react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useNotificationStore } from "../stores/notificationStore";

export default function Notifications() {
  const { notifications, fetchNotifications, markAsRead, markAllAsRead, deleteNotification, isLoading } = useNotificationStore();

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const getIcon = (type) => {
    switch (type) {
      case 'due_soon': return '⏰';
      case 'overdue': return '⚠️';
      case 'daily_digest': return '📅';
      default: return '📩';
    }
  };

  return (
    <div className="notifications-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 className="page-title" style={{ margin: 0 }}>Notificações</h2>
        {notifications.some(n => n.isRead === 0) && (
          <button className="btn btn-secondary btn-sm" onClick={markAllAsRead}>
            Marcar todas lidas
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
        </div>
      ) : notifications.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔕</div>
          <div className="empty-state-text">Você não tem notificações.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {notifications.map(notif => (
            <div 
              key={notif.id}
              style={{
                display: 'flex', gap: '16px', padding: '16px',
                background: notif.isRead === 0 ? 'rgba(255,255,255,0.08)' : 'var(--glass-bg)',
                border: '1px solid',
                borderColor: notif.isRead === 0 ? 'var(--primary-500)' : 'var(--glass-border)',
                borderRadius: 'var(--radius-lg)',
                alignItems: 'flex-start',
                transition: 'all 0.2s ease',
                opacity: notif.isRead === 0 ? 1 : 0.6
              }}
            >
              <div style={{ fontSize: '24px' }}>{getIcon(notif.type)}</div>
              
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '16px' }}>{notif.title}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                    {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true, locale: ptBR })}
                  </div>
                </div>
                <div style={{ marginTop: '8px', color: 'var(--text-secondary)' }}>{notif.message}</div>
                
                <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                  {notif.isRead === 0 && (
                    <button className="btn btn-ghost btn-sm" onClick={() => markAsRead(notif.id)} style={{ padding: 0 }}>
                      ✓ Marcar como lida
                    </button>
                  )}
                  <button className="btn btn-ghost btn-sm" onClick={() => deleteNotification(notif.id)} style={{ padding: 0, color: 'var(--danger-light)' }}>
                    🗑️ Excluir
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
