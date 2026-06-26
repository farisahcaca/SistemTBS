import { prisma } from '@/lib/db';
import Link from 'next/link';
import { Plus, Scale } from 'lucide-react';
import TransaksiListClient from './TransaksiListClient';

export const dynamic = 'force-dynamic';

export default async function TransaksiPage() {
  const transaksi = await prisma.transaksi.findMany({
    include: {
      supplier: true,
      kendaraan: true,
      grading: true,
    },
    orderBy: { tanggal: 'desc' }
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header-card">
        <Scale size={150} style={{ position: 'absolute', right: '-10px', top: '-20px', color: 'var(--color-primary-light)', transform: 'rotate(-15deg)' }} />
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 className="page-header-title">Data Transaksi</h1>
            <p className="page-header-desc" style={{ maxWidth: '600px' }}>
              Kelola seluruh riwayat penerimaan, penimbangan, dan grading TBS kelapa sawit dari supplier secara real-time.
            </p>
          </div>
          <Link href="/transaksi/form" className="btn btn-primary">
            <Plus size={18} /> Tambah Transaksi
          </Link>
        </div>
      </div>

      <TransaksiListClient initialData={transaksi} />
    </div>
  );
}
