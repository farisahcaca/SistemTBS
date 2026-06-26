import { prisma } from '@/lib/db';
import TransaksiFormClient from './TransaksiFormClient';

export const dynamic = 'force-dynamic';

export default async function TransaksiFormPage() {
  const suppliers = await prisma.supplier.findMany({
    include: { kendaraan: true },
    orderBy: { nama: 'asc' }
  });

  // Get current active price (latest date)
  const hargaAktif = await prisma.hargaSawit.findFirst({
    orderBy: { tanggal: 'desc' }
  });

  return (
    <div>
      <div className="page-header-card">
        <h1 className="page-header-title">Input Transaksi Baru</h1>
        <p className="page-header-desc">
          Masukkan data timbangan dan hasil grading buah sawit
        </p>
      </div>
      
      <TransaksiFormClient 
        suppliers={suppliers} 
        hargaAktif={hargaAktif?.harga_per_kg || 0} 
      />
    </div>
  );
}
