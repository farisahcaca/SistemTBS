"use client";

import { useState, useMemo } from 'react';
import { Supplier, Kendaraan } from '@prisma/client';
import { useRouter } from 'next/navigation';
import { addTransaksi } from '../actions';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

type SupplierWithKendaraan = Supplier & { kendaraan: Kendaraan[] };

export default function TransaksiFormClient({ 
  suppliers, 
  hargaAktif 
}: { 
  suppliers: SupplierWithKendaraan[],
  hargaAktif: number
}) {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    tanggal: new Date().toISOString().split('T')[0],
    supplier_id: '',
    kendaraan_id: '',
    nama_sopir: '',
    berat_bruto: '',
    berat_tara: '',
    
    // Grading
    grading_mentah: false,
    grading_lewat_matang: false,
    grading_sampah: false,
    grading_tangkai_panjang: false,
  });

  const selectedSupplier = suppliers.find(s => s.id === formData.supplier_id);
  const kendaraanList = selectedSupplier ? selectedSupplier.kendaraan : [];

  // Reactive Calculations
  const bruto = parseFloat(formData.berat_bruto) || 0;
  const tara = parseFloat(formData.berat_tara) || 0;
  const netto = Math.max(0, bruto - tara);
  
  const totalNilaiAwal = netto * hargaAktif;

  const persenMentah = formData.grading_mentah ? 5 : 0;
  const persenLewatMatang = formData.grading_lewat_matang ? 2 : 0;
  const persenSampah = formData.grading_sampah ? 2 : 0;
  const persenTangkaiPanjang = formData.grading_tangkai_panjang ? 1 : 0;
  
  const totalPotonganPersen = persenMentah + persenLewatMatang + persenSampah + persenTangkaiPanjang;
  const nilaiSetelahPotongan = totalNilaiAwal - (totalNilaiAwal * (totalPotonganPersen / 100));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hargaAktif === 0) {
      alert("Harga sawit belum diatur untuk hari ini. Silakan atur harga di menu Harga Sawit terlebih dahulu.");
      return;
    }

    try {
      await addTransaksi({
        tanggal: formData.tanggal,
        supplier_id: formData.supplier_id,
        kendaraan_id: formData.kendaraan_id,
        nama_sopir: formData.nama_sopir,
        berat_bruto: bruto,
        berat_tara: tara,
        berat_netto: netto,
        harga_per_kg: hargaAktif,
        total_nilai: totalNilaiAwal,
        persen_mentah: persenMentah,
        persen_lewat_matang: persenLewatMatang,
        persen_sampah: persenSampah,
        persen_tangkai_panjang: persenTangkaiPanjang,
        total_potongan_persen: totalPotonganPersen,
        nilai_setelah_potongan: nilaiSetelahPotongan
      });
      // The server action succeeded, redirect manually
      router.push('/transaksi');
      router.refresh();
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat menyimpan transaksi.");
    }
  };

  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  });

  return (
    <div style={{ maxWidth: '1000px' }}>
      <Link href="/transaksi" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.875rem' }}>
        <ArrowLeft size={16} /> Kembali ke Data Transaksi
      </Link>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          {/* KOLOM KIRI: DATA TRANSAKSI */}
          <div className="card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-main)' }}>
              Data Timbangan
            </h3>

            <div className="form-group">
              <label className="form-label">Tanggal Transaksi</label>
              <input 
                type="date" 
                className="form-input" 
                required
                value={formData.tanggal}
                onChange={(e) => setFormData({...formData, tanggal: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Supplier *</label>
              <select 
                className="form-input" 
                required
                value={formData.supplier_id}
                onChange={(e) => {
                  setFormData({
                    ...formData, 
                    supplier_id: e.target.value,
                    kendaraan_id: '',
                    nama_sopir: ''
                  });
                }}
              >
                <option value="" disabled>Pilih Supplier</option>
                {suppliers.map(s => (
                  <option key={s.id} value={s.id}>{s.nama}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Kendaraan *</label>
              <select 
                className="form-input" 
                required
                disabled={!formData.supplier_id}
                value={formData.kendaraan_id}
                onChange={(e) => {
                  const k = kendaraanList.find(v => v.id === e.target.value);
                  setFormData({
                    ...formData, 
                    kendaraan_id: e.target.value,
                    nama_sopir: k?.nama_sopir || ''
                  });
                }}
              >
                <option value="" disabled>Pilih Kendaraan</option>
                {kendaraanList.map(k => (
                  <option key={k.id} value={k.id}>{k.plat_nomor} ({k.jenis_kendaraan.replace('_', ' ')})</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Nama Sopir</label>
              <select 
                className="form-input" 
                value={formData.nama_sopir}
                onChange={(e) => setFormData({...formData, nama_sopir: e.target.value})}
                disabled={!formData.supplier_id}
              >
                <option value="">-- Pilih Sopir --</option>
                {Array.from(new Set(kendaraanList.map(k => k.nama_sopir).filter((s): s is string => !!s))).map((sopir, idx) => (
                  <option key={idx} value={sopir}>{sopir}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Berat Bruto (Kg) *</label>
                <input 
                  type="number" 
                  className="form-input" 
                  required
                  min="0"
                  placeholder="Bruto"
                  value={formData.berat_bruto}
                  onChange={(e) => setFormData({...formData, berat_bruto: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Berat Tara (Kg) *</label>
                <input 
                  type="number" 
                  className="form-input" 
                  required
                  min="0"
                  placeholder="Tara"
                  value={formData.berat_tara}
                  onChange={(e) => setFormData({...formData, berat_tara: e.target.value})}
                />
              </div>
            </div>

            <div style={{ 
              backgroundColor: 'var(--color-primary-light)', 
              padding: '1.25rem', 
              borderRadius: 'var(--radius-lg)', 
              marginTop: '1.5rem',
              border: '1px solid rgba(5, 150, 105, 0.12)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.875rem' }}>Berat Bersih (Netto):</span>
                <span style={{ color: 'var(--color-primary)', fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.01em' }}>
                  {netto.toLocaleString('id-ID')} <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Kg</span>
                </span>
              </div>
              <div style={{ borderTop: '1px dashed rgba(5, 150, 105, 0.2)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.875rem' }}>Harga Harian Aktif:</span>
                <span style={{ color: 'var(--color-primary)', fontWeight: 700, fontSize: '1rem' }}>
                  {formatter.format(hargaAktif)} <span style={{ fontSize: '0.75rem', fontWeight: 500 }}>/ Kg</span>
                </span>
              </div>
            </div>
          </div>

          {/* KOLOM KANAN: GRADING & HASIL */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="card">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-main)' }}>
                Grading Buah (Potongan)
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div 
                  className={`check-card ${formData.grading_mentah ? 'active' : ''}`}
                  onClick={() => setFormData({...formData, grading_mentah: !formData.grading_mentah})}
                >
                  <div className="check-card-left">
                    <div className="check-card-checkbox"></div>
                    <span className="check-card-title">Buah Mentah</span>
                  </div>
                  <span className="badge badge-danger">Potongan 5%</span>
                </div>

                <div 
                  className={`check-card ${formData.grading_lewat_matang ? 'active' : ''}`}
                  onClick={() => setFormData({...formData, grading_lewat_matang: !formData.grading_lewat_matang})}
                >
                  <div className="check-card-left">
                    <div className="check-card-checkbox"></div>
                    <span className="check-card-title">Lewat Matang (Busuk)</span>
                  </div>
                  <span className="badge badge-warning">Potongan 2%</span>
                </div>

                <div 
                  className={`check-card ${formData.grading_sampah ? 'active' : ''}`}
                  onClick={() => setFormData({...formData, grading_sampah: !formData.grading_sampah})}
                >
                  <div className="check-card-left">
                    <div className="check-card-checkbox"></div>
                    <span className="check-card-title">Sampah / Kotoran</span>
                  </div>
                  <span className="badge badge-warning">Potongan 2%</span>
                </div>

                <div 
                  className={`check-card ${formData.grading_tangkai_panjang ? 'active' : ''}`}
                  onClick={() => setFormData({...formData, grading_tangkai_panjang: !formData.grading_tangkai_panjang})}
                >
                  <div className="check-card-left">
                    <div className="check-card-checkbox"></div>
                    <span className="check-card-title">Tangkai Panjang</span>
                  </div>
                  <span className="badge" style={{ backgroundColor: 'var(--color-surface-hover)', color: 'var(--color-text-muted)' }}>Potongan 1%</span>
                </div>
              </div>
              
              <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px dashed var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--color-text-muted)', fontWeight: 600, fontSize: '0.875rem' }}>Total Potongan Persen:</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: totalPotonganPersen > 0 ? 'var(--color-danger)' : 'var(--color-success)' }}>
                  {totalPotonganPersen}%
                </span>
              </div>
            </div>

            <div className="card" style={{ 
              backgroundColor: 'var(--color-secondary)', 
              color: '#f8fafc',
              border: 'none',
              boxShadow: 'var(--shadow-lg)',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}>
              <div>
                <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
                  Kalkulasi Nilai Akhir
                </h3>
                <p style={{ fontSize: '0.875rem', color: '#cbd5e1' }}>Rincian pembayaran bersih supplier</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', borderTop: '1px solid #334155', paddingTop: '1rem', paddingBottom: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1', fontSize: '0.875rem' }}>
                  <span>Nilai Kotor (Awal)</span>
                  <span style={{ fontWeight: 500 }}>{formatter.format(totalNilaiAwal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#fca5a5', fontSize: '0.875rem' }}>
                  <span>Total Potongan ({totalPotonganPersen}%)</span>
                  <span style={{ fontWeight: 500 }}>- {formatter.format(totalNilaiAwal - nilaiSetelahPotongan)}</span>
                </div>
              </div>

              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                borderTop: '1px dashed #475569', 
                paddingTop: '1.25rem',
                marginTop: '0.25rem'
              }}>
                <span style={{ fontWeight: 600, fontSize: '0.9375rem', color: '#cbd5e1' }}>Total Dibayar</span>
                <span style={{ fontSize: '1.875rem', fontWeight: 700, color: '#10b981', letterSpacing: '-0.02em' }}>
                  {formatter.format(nilaiSetelahPotongan)}
                </span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1rem', height: 'auto' }}>
              Simpan Transaksi
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
