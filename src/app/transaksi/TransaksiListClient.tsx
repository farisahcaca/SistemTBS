"use client";

import { useState } from 'react';
import { Transaksi, Supplier, Kendaraan, Grading } from '@prisma/client';
import { Trash2, Search, FileText, TrendingUp, Scale as ScaleIcon } from 'lucide-react';
import { deleteTransaksi } from './actions';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

type TransaksiComplete = Transaksi & { 
  supplier: Supplier, 
  kendaraan: Kendaraan,
  grading: Grading | null
};

export default function TransaksiListClient({ initialData }: { initialData: TransaksiComplete[] }) {
  const [transaksiList, setTransaksiList] = useState(initialData);
  const [search, setSearch] = useState('');

  const filteredData = transaksiList.filter(t => 
    t.no_transaksi.toLowerCase().includes(search.toLowerCase()) || 
    t.supplier.nama.toLowerCase().includes(search.toLowerCase()) ||
    t.kendaraan.plat_nomor.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data transaksi ini? Data grading terkait juga akan terhapus.')) {
      await deleteTransaksi(id);
      setTransaksiList(transaksiList.filter(t => t.id !== id));
    }
  };

  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  });

  const totalNetto = filteredData.reduce((sum, t) => sum + t.berat_netto, 0);
  const totalNilai = filteredData.reduce((sum, t) => sum + (t.grading?.nilai_setelah_potongan || t.total_nilai), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
        <div className="card" style={{ padding: '1.25rem', borderLeft: '4px solid var(--color-primary)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', color: 'var(--color-primary)' }}>
            <FileText size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontWeight: 600, marginBottom: '0.25rem' }}>Total Transaksi</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text-main)' }}>{filteredData.length}</div>
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem', borderLeft: '4px solid var(--color-warning)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-warning-light)', borderRadius: 'var(--radius-md)', color: 'var(--color-warning)' }}>
            <ScaleIcon size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontWeight: 600, marginBottom: '0.25rem' }}>Total Tonase (Netto)</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text-main)' }}>
              {totalNetto.toLocaleString('id-ID')} <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--color-text-light)' }}>Kg</span>
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem', borderLeft: '4px solid var(--color-success)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-success-light)', borderRadius: 'var(--radius-md)', color: 'var(--color-success)' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontWeight: 600, marginBottom: '0.25rem' }}>Total Nilai Akhir</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text-main)' }}>{formatter.format(totalNilai)}</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-primary)' }} />
            Daftar Transaksi
          </h2>
          <div style={{ position: 'relative', width: '100%', maxWidth: '320px' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-light)', pointerEvents: 'none' }} />
            <input 
              type="text" 
              placeholder="Cari no transaksi, supplier, plat..." 
              className="form-input" 
              style={{ paddingLeft: '2.5rem' }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>No Transaksi</th>
                <th>Tanggal</th>
                <th>Supplier</th>
                <th>Kendaraan</th>
                <th style={{ textAlign: 'right' }}>Netto (Kg)</th>
                <th style={{ textAlign: 'center' }}>Potongan</th>
                <th style={{ textAlign: 'right' }}>Nilai Akhir (Rp)</th>
                <th style={{ width: '70px', textAlign: 'center' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map(t => (
                  <tr key={t.id}>
                    <td style={{ fontWeight: 600, color: 'var(--color-primary)', fontFamily: 'monospace', fontSize: '0.875rem' }}>{t.no_transaksi}</td>
                    <td style={{ fontSize: '0.875rem' }}>
                      <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>{format(new Date(t.tanggal), 'dd MMM yyyy', { locale: localeId })}</div>
                      <div style={{ color: 'var(--color-text-light)', fontSize: '0.75rem' }}>{format(new Date(t.tanggal), 'HH:mm', { locale: localeId })}</div>
                    </td>
                    <td style={{ fontWeight: 600 }}>{t.supplier.nama}</td>
                    <td>
                      <span style={{ fontWeight: 600, fontSize: '0.8125rem', backgroundColor: 'var(--color-surface-hover)', padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
                        {t.kendaraan.plat_nomor}
                      </span>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-light)', marginTop: '0.25rem' }}>{t.nama_sopir}</div>
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--color-text-main)', textAlign: 'right' }}>
                      {t.berat_netto.toLocaleString('id-ID')}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      {t.grading?.total_potongan_persen ? (
                        <span className="badge badge-danger">{t.grading.total_potongan_persen}%</span>
                      ) : (
                        <span className="badge badge-success">0%</span>
                      )}
                    </td>
                    <td style={{ fontWeight: 700, textAlign: 'right', color: 'var(--color-text-main)' }}>
                      {formatter.format(t.grading?.nilai_setelah_potongan || t.total_nilai)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button 
                        style={{ 
                          color: 'var(--color-danger)', 
                          padding: '0.375rem', 
                          borderRadius: 'var(--radius-md)', 
                          backgroundColor: 'var(--color-danger-light)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'var(--color-danger)';
                          e.currentTarget.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'var(--color-danger-light)';
                          e.currentTarget.style.color = 'var(--color-danger)';
                        }}
                        onClick={() => handleDelete(t.id)}
                        title="Hapus Transaksi"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-light)' }}>
                    Tidak ada data transaksi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
