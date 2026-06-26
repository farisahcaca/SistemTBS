import { prisma } from '@/lib/db';
import RecapClient from './RecapClient';

export const dynamic = 'force-dynamic';

export default async function RekapPage() {
  const suppliers = await prisma.supplier.findMany({
    orderBy: { nama: 'asc' }
  });

  const transaksi = await prisma.transaksi.findMany({
    include: {
      kendaraan: true,
      supplier: true,
      grading: true
    },
    orderBy: { tanggal: 'asc' }
  });

  return (
    <div>
      <div className="page-header-card">
        <h1 className="page-header-title">Rekapitulasi Transaksi</h1>
        <p className="page-header-desc">
          Filter dan cetak rekap transaksi berdasarkan supplier dan periode tanggal
        </p>
      </div>
      
      <RecapClient suppliers={suppliers} allTransaksi={transaksi} />
    </div>
  );
}
