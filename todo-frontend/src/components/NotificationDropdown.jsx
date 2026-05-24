import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useNotificationStore } from '../stores/notificationStore';

export default function NotificationDropdown() {
  const { notifications, fetchNotifications, markAsRead, markAllAsRead, setDropdown } = useNotificationStore();

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const recentNotifications = notifications.slice(0, 5);

  const getIcon = (type) => {
    switch (type) {
      case 'due_soon': return '⏰';
      case 'overdue': return '⚠️';
      case 'daily_digest': return '📅';
      default: return '📩';
    }
  };

  return (
    <div className="notification-dropdown" style={{
      position: 'absolute', top: '100%', right: '0', width: '320px',
      background: 'rgba(30, 30, 40, 0.95)', backdropFilter: 'blur(16px)',
      border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--glass-shadow)', zIndex: 1000, marginTop: '12px',
      overflow: 'hidden', display: 'flex', flexDirection: 'column'
    }}>
      <div style={{ padding: '16px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontSize: '16px' }}>Notificações</h3>
        {notifications.some(n => n.isRead === 0) && (
          <button onClick={markAllAsRead} style={{ fontSize: '12px', color: 'var(--primary-300)' }}>
            Marcar todas lidas
          </button>
        )}
      </div>

      <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
        {recentNotifications.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
            Nenhuma notificação.
          </div>
        ) : (
          recentNotifications.map(notif => (
            <div 
              key={notif.id} 
              onClick={() => { if (notif.isRead === 0) markAsRead(notif.id); }}
              className={`notification-item ${notif.isRead === 0 ? 'unread' : ''}`}
              style={{
                padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)',
                display: 'flex', gap: '12px', cursor: 'pointer',
                background: notif.isRead === 0 ? 'rgba(255,255,255,0.05)' : 'transparent',
                opacity: notif.isRead === 0 ? 1 : 0.6
              }}
            >
              <div style={{ fontSize: '20px' }}>{getIcon(notif.type)}</div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 'bold' }}>{notif.title}</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{notif.message}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                  {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true, locale: ptBR })}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <Link 
        to="/notifications" 
        onClick={() => setDropdown(false)}
        style={{ padding: '12px', textAlign: 'center', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-subtle)', display: 'block', fontSize: '14px', fontWeight: 'bold' }}
      >
        Ver todas
      </Link>
    </div>
  );
}
