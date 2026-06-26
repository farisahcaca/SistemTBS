import { prisma } from '@/lib/db';
import styles from './Dashboard.module.css';
import { 
  Scale, 
  BadgeDollarSign, 
  Users, 
  Truck 
} from 'lucide-react';
import DashboardCharts from '@/components/DashboardCharts';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  // Aggregate Data
  const totalTransaksi = await prisma.transaksi.aggregate({
    _sum: {
      berat_netto: true,
      total_nilai: true,
    }
  });

  const totalSupplier = await prisma.supplier.count();
  const totalKendaraan = await prisma.kendaraan.count();

  // For chart: Tonase & Nilai per day
  const allTransaksiList = await prisma.transaksi.findMany({
    select: {
      tanggal: true,
      berat_netto: true,
      total_nilai: true,
    },
    orderBy: {
      tanggal: 'asc',
    }
  });

  const dailyStatsMap: Record<string, { tonase: number; nilai: number }> = {};
  allTransaksiList.forEach(t => {
    const dateStr = t.tanggal.toISOString().split('T')[0];
    if (!dailyStatsMap[dateStr]) {
      dailyStatsMap[dateStr] = { tonase: 0, nilai: 0 };
    }
    dailyStatsMap[dateStr].tonase += t.berat_netto;
    dailyStatsMap[dateStr].nilai += t.total_nilai;
  });

  // For chart: Top Suppliers by Tonase
  const topSuppliers = await prisma.transaksi.groupBy({
    by: ['supplier_id'],
    _sum: {
      berat_netto: true,
    },
    orderBy: {
      _sum: {
        berat_netto: 'desc',
      }
    },
    take: 5,
  });

  // Fetch supplier names
  const supplierIds = topSuppliers.map(t => t.supplier_id);
  const suppliers = await prisma.supplier.findMany({
    where: { id: { in: supplierIds } },
    select: { id: true, nama: true }
  });

  const topSuppliersData = topSuppliers.map(ts => ({
    name: suppliers.find(s => s.id === ts.supplier_id)?.nama || 'Unknown',
    tonase: ts._sum.berat_netto || 0,
  }));

  const chartData = {
    dailyStats: Object.entries(dailyStatsMap).map(([date, stats]) => ({
      date,
      tonase: stats.tonase,
      nilai: stats.nilai,
    })),
    topSuppliers: topSuppliersData,
  };

  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  });

  return (
    <div className={styles.dashboardContainer}>
      <div className={styles.heroCard}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>Dashboard</h1>
          <p className={styles.heroDesc}>Ringkasan operasional dan transaksi kelapa sawit hari ini.</p>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <div className={styles.statIconWrapper} style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)' }}>
              <Scale size={20} />
            </div>
            <h3 className={styles.statTitle}>Total Tonase</h3>
          </div>
          <p className={styles.statValue}>
            {((totalTransaksi._sum.berat_netto || 0) / 1000).toLocaleString('id-ID')} <span className={styles.statUnit}>Ton</span>
          </p>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <div className={styles.statIconWrapper} style={{ backgroundColor: 'var(--color-warning-light)', color: 'var(--color-warning)' }}>
              <BadgeDollarSign size={20} />
            </div>
            <h3 className={styles.statTitle}>Total Nilai Buah</h3>
          </div>
          <p className={styles.statValue}>
            {formatter.format(totalTransaksi._sum.total_nilai || 0)}
          </p>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <div className={styles.statIconWrapper} style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
              <Users size={20} />
            </div>
            <h3 className={styles.statTitle}>Supplier Aktif</h3>
          </div>
          <p className={styles.statValue}>
            {totalSupplier} <span className={styles.statUnit}>Orang</span>
          </p>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <div className={styles.statIconWrapper} style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}>
              <Truck size={20} />
            </div>
            <h3 className={styles.statTitle}>Kendaraan</h3>
          </div>
          <p className={styles.statValue}>
            {totalKendaraan} <span className={styles.statUnit}>Unit</span>
          </p>
        </div>
      </div>

      <div className={styles.chartsSection}>
        <DashboardCharts data={chartData} />
      </div>
    </div>
  );
}
