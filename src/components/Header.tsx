"use client";

import { Bell, User, Menu } from 'lucide-react';
import styles from './Header.module.css';

interface HeaderProps {
  onToggleSidebar?: () => void;
  user?: any;
}

export default function Header({ onToggleSidebar, user }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Toggle Button - Visible only on mobile/tablet */}
        {onToggleSidebar && (
          <button 
            className={styles.menuToggle} 
            onClick={onToggleSidebar}
            aria-label="Buka Menu"
          >
            <Menu size={22} />
          </button>
        )}
      </div>
      
      <div className={styles.actions}>
        <button className={styles.actionBtn} aria-label="Notifikasi">
          <Bell size={18} />
          <span className={styles.badge}></span>
        </button>
        
        <div className={styles.profile}>
          <div className={styles.avatar}>
            <User size={18} />
          </div>
          <div className={styles.userInfo}>
            <span className={styles.userName}>{user ? user.nama : 'Admin'}</span>
            <span className={styles.userRole}>Penimbangan</span>
          </div>
        </div>
      </div>
    </header>
  );
}
