import { prisma } from '@/lib/db';
import SupplierClient from './SupplierClient';

export const dynamic = 'force-dynamic';

export default async function SupplierPage() {
  const suppliers = await prisma.supplier.findMany({
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div>
      <div className="page-header-card">
        <h1 className="page-header-title">Data Supplier</h1>
        <p className="page-header-desc">
          Kelola data pemasok buah sawit
        </p>
      </div>
      
      <SupplierClient initialData={suppliers} />
    </div>
  );
}
