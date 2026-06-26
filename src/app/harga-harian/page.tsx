import { prisma } from '@/lib/db';
import HargaClient from './HargaClient';

export const dynamic = 'force-dynamic';

export default async function HargaHarianPage() {
  const hargaHarian = await prisma.hargaSawit.findMany({
    orderBy: { tanggal: 'desc' }
  });

  return (
    <div>
      <div className="page-header-card">
        <h1 className="page-header-title">Harga Sawit Harian</h1>
        <p className="page-header-desc">
          Kelola data harga beli kelapa sawit berdasarkan tanggal
        </p>
      </div>
      
      <HargaClient initialData={hargaHarian} />
    </div>
  );
}
