"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  Truck, 
  BadgeDollarSign, 
  Scale,
  FileSpreadsheet,
  X,
  LogOut
} from 'lucide-react';
import styles from './Sidebar.module.css';
import clsx from 'clsx';
import { useRouter } from 'next/navigation';

const menuItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/supplier', label: 'Data Supplier', icon: Users },
  { href: '/kendaraan', label: 'Data Kendaraan', icon: Truck },
  { href: '/harga-harian', label: 'Harga Sawit', icon: BadgeDollarSign },
  { href: '/transaksi', label: 'Transaksi Timbang', icon: Scale },
  { href: '/rekap', label: 'Rekap Supplier', icon: FileSpreadsheet },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  user?: any;
}

export default function Sidebar({ isOpen, onClose, user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLinkClick = () => {
    if (onClose) {
      onClose();
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  };

  return (
    <aside className={clsx(styles.sidebar, isOpen && styles.sidebarOpen)}>
      <div className={styles.logoContainer}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
          <div className={styles.logoIcon}>
            <Scale size={24} color="white" />
          </div>
          <h1 className={styles.logoText}>Palm TBS</h1>
        </div>
        
        {/* Mobile close button */}
        {onClose && (
          <button 
            className={styles.closeBtn} 
            onClick={onClose}
            aria-label="Tutup Menu"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <nav className={styles.nav}>
        <ul className={styles.navList}>
          {menuItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            const Icon = item.icon;
            
            return (
              <li key={item.href} className={styles.navItem}>
                <Link 
                  href={item.href} 
                  className={clsx(styles.navLink, isActive && styles.active)}
                  onClick={handleLinkClick}
                >
                  <Icon size={20} className={styles.navIcon} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      
      <div className={styles.footer} style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <p style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '4px' }}>{user ? user.nama : 'Admin'}</p>
          <p style={{ fontSize: '12px', opacity: 0.7 }}>Operator Timbangan</p>
        </div>
        <button 
          onClick={handleLogout}
          style={{ 
            display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(220, 38, 38, 0.2)', 
            color: '#fca5a5', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', 
            cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', width: '100%', justifyContent: 'center', transition: 'all 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.background = 'rgba(220, 38, 38, 0.4)'}
          onMouseOut={(e) => e.currentTarget.style.background = 'rgba(220, 38, 38, 0.2)'}
        >
          <LogOut size={16} /> Keluar
        </button>
      </div>
    </aside>
  );
}

