import React, { useEffect, useRef } from 'react';
import { useNotificationStore } from '../stores/notificationStore';
import NotificationDropdown from './NotificationDropdown';

export default function NotificationBell() {
  const { unreadCount, showDropdown, toggleDropdown, setDropdown, fetchUnreadCount, startPolling } = useNotificationStore();
  const dropdownRef = useRef(null);

  useEffect(() => {
    fetchUnreadCount();
    const stopPolling = startPolling();
    return () => stopPolling();
  }, [fetchUnreadCount, startPolling]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [setDropdown]);

  return (
    <div className="notification-bell" ref={dropdownRef} style={{ position: 'relative' }}>
      <button 
        onClick={toggleDropdown}
        style={{ 
          background: 'none', border: 'none', color: 'white', fontSize: '20px', 
          cursor: 'pointer', padding: '8px', display: 'flex', alignItems: 'center' 
        }}
      >
        🔔
        {unreadCount > 0 && (
          <span className="notification-badge" style={{
            position: 'absolute', top: '0', right: '0', background: 'var(--danger)',
            color: 'white', fontSize: '10px', fontWeight: 'bold', padding: '2px 6px',
            borderRadius: '10px', border: '2px solid var(--bg-body)'
          }}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && <NotificationDropdown />}
    </div>
  );
}
