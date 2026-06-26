import { prisma } from '@/lib/db';
import KendaraanClient from './KendaraanClient';

export const dynamic = 'force-dynamic';

export default async function KendaraanPage() {
  const kendaraan = await prisma.kendaraan.findMany({
    include: { supplier: true },
    orderBy: { createdAt: 'desc' }
  });

  const suppliers = await prisma.supplier.findMany({
    select: { id: true, nama: true }
  });

  return (
    <div>
      <div className="page-header-card">
        <h1 className="page-header-title">Data Kendaraan</h1>
        <p className="page-header-desc">
          Kelola data kendaraan dan sopir untuk pengangkutan buah sawit
        </p>
      </div>
      
      <KendaraanClient initialData={kendaraan} suppliers={suppliers} />
    </div>
  );
}
