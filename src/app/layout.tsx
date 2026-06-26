import type { Metadata } from 'next';
import './globals.css';
import AppShell from '@/components/AppShell';

export const metadata: Metadata = {
  title: 'Sistem Pencatatan TBS Kelapa Sawit',
  description: 'Aplikasi enterprise untuk pencatatan dan rekapitulasi timbangan Tandan Buah Segar (TBS) Kelapa Sawit',
};

import { getSession } from '@/lib/auth';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSession();

  return (
    <html lang="id">
      <body>
        <AppShell user={user}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}

