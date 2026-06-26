"use client";

import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

import { usePathname } from 'next/navigation';

interface AppShellProps {
  children: React.ReactNode;
  user?: any;
}

export default function AppShell({ children, user }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  // Jika ini halaman login atau register, render langsung tanpa layout dashboard
  if (pathname === '/login' || pathname === '/register') {
    return <>{children}</>;
  }

  return (
    <div className="app-shell-container">
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} user={user} />
      
      {/* Backdrop overlay for mobile screens */}
      {sidebarOpen && (
        <div 
          className="sidebar-backdrop" 
          onClick={closeSidebar}
        />
      )}

      <div className="main-layout-wrapper">
        <Header onToggleSidebar={toggleSidebar} user={user} />
        <main className="main-content-area">
          {children}
        </main>
      </div>
    </div>
  );
}
