"use client";

import { forwardRef } from 'react';
import { Transaksi, Kendaraan, Supplier, Grading } from '@prisma/client';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

type TransaksiComplete = Transaksi & { 
  kendaraan: Kendaraan, 
  supplier: Supplier,
  grading: Grading | null
};

interface PrintableRecapProps {
  supplier: Supplier | null;
  startDate: string;
  endDate: string;
  transaksi: TransaksiComplete[];
}

const PrintableRecap = forwardRef<HTMLDivElement, PrintableRecapProps>(
  ({ supplier, startDate, endDate, transaksi }, ref) => {
    
    const formatter = new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    });

    const totalTonase = transaksi.reduce((sum, t) => sum + t.berat_netto, 0);
    const totalNilai = transaksi.reduce((sum, t) => sum + (t.grading?.nilai_setelah_potongan || t.total_nilai), 0);

    return (
      <div ref={ref} style={{ padding: '50px', backgroundColor: 'white', color: '#2c3521', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px', borderBottom: '3px solid #556b2f', paddingBottom: '20px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: '800', margin: '0 0 5px 0', color: '#556b2f', textTransform: 'uppercase', letterSpacing: '0.5px' }}>REKAP SETORAN TBS</h1>
            <h2 style={{ fontSize: '16px', fontWeight: '600', margin: 0, color: '#4a5738' }}>PT. PALM TBS MAKMUR JAYA</h2>
          </div>
          <div style={{ textAlign: 'right', fontSize: '13px', color: '#666' }}>
            <p style={{ margin: '0 0 5px 0' }}>Tanggal Cetak: {format(new Date(), 'dd MMMM yyyy HH:mm', { locale: localeId })}</p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', backgroundColor: '#f4f7f0', padding: '20px', borderRadius: '8px' }}>
          <table style={{ width: '100%', border: 'none', fontSize: '14px' }}>
            <tbody>
              <tr>
                <td style={{ width: '120px', padding: '6px 0', fontWeight: 'bold', color: '#556b2f' }}>Nama Supplier</td>
                <td style={{ padding: '6px 0', fontWeight: '600' }}>: {supplier ? supplier.nama : 'Semua Supplier'}</td>
                <td style={{ width: '120px', padding: '6px 0', fontWeight: 'bold', color: '#556b2f' }}>Periode Rekap</td>
                <td style={{ padding: '6px 0', fontWeight: '600' }}>
                  : {startDate ? format(new Date(startDate), 'dd MMM yyyy', { locale: localeId }) : '-'} s/d {endDate ? format(new Date(endDate), 'dd MMM yyyy', { locale: localeId }) : '-'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '40px', fontSize: '14px' }}>
          <thead>
            <tr>
              <th style={{ borderBottom: '2px solid #556b2f', padding: '12px 10px', backgroundColor: '#556b2f', color: 'white', textAlign: 'left', borderRadius: '6px 0 0 0' }}>Tanggal</th>
              <th style={{ borderBottom: '2px solid #556b2f', padding: '12px 10px', backgroundColor: '#556b2f', color: 'white', textAlign: 'left' }}>Kendaraan</th>
              <th style={{ borderBottom: '2px solid #556b2f', padding: '12px 10px', backgroundColor: '#556b2f', color: 'white', textAlign: 'right' }}>Netto (Kg)</th>
              <th style={{ borderBottom: '2px solid #556b2f', padding: '12px 10px', backgroundColor: '#556b2f', color: 'white', textAlign: 'right' }}>Potongan</th>
              <th style={{ borderBottom: '2px solid #556b2f', padding: '12px 10px', backgroundColor: '#556b2f', color: 'white', textAlign: 'right' }}>Harga/Kg</th>
              <th style={{ borderBottom: '2px solid #556b2f', padding: '12px 10px', backgroundColor: '#556b2f', color: 'white', textAlign: 'right', borderRadius: '0 6px 0 0' }}>Nilai Buah (Rp)</th>
            </tr>
          </thead>
          <tbody>
            {transaksi.map((t, index) => (
              <tr key={t.id} style={{ backgroundColor: index % 2 === 0 ? 'white' : '#fafcf8' }}>
                <td style={{ borderBottom: '1px solid #e5e7eb', padding: '10px' }}>
                  {format(new Date(t.tanggal), 'dd MMM yyyy', { locale: localeId })}
                </td>
                <td style={{ borderBottom: '1px solid #e5e7eb', padding: '10px', fontWeight: '500' }}>{t.kendaraan.plat_nomor}</td>
                <td style={{ borderBottom: '1px solid #e5e7eb', padding: '10px', textAlign: 'right', fontWeight: '600' }}>{t.berat_netto.toLocaleString('id-ID')}</td>
                <td style={{ borderBottom: '1px solid #e5e7eb', padding: '10px', textAlign: 'right' }}>
                  {t.grading?.total_potongan_persen || 0}%
                </td>
                <td style={{ borderBottom: '1px solid #e5e7eb', padding: '10px', textAlign: 'right' }}>{formatter.format(t.harga_per_kg)}</td>
                <td style={{ borderBottom: '1px solid #e5e7eb', padding: '10px', textAlign: 'right', fontWeight: '600', color: '#556b2f' }}>
                  {formatter.format(t.grading?.nilai_setelah_potongan || t.total_nilai)}
                </td>
              </tr>
            ))}
            <tr style={{ backgroundColor: '#e6ead8', fontWeight: 'bold' }}>
              <td colSpan={2} style={{ padding: '15px 10px', textAlign: 'right', color: '#2c3521' }}>TOTAL KESELURUHAN :</td>
              <td style={{ padding: '15px 10px', textAlign: 'right', color: '#2c3521', fontSize: '15px' }}>{totalTonase.toLocaleString('id-ID')} Kg</td>
              <td colSpan={2} style={{ padding: '15px 10px' }}></td>
              <td style={{ padding: '15px 10px', textAlign: 'right', color: '#556b2f', fontSize: '15px' }}>{formatter.format(totalNilai)}</td>
            </tr>
          </tbody>
        </table>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '60px', padding: '0 20px', fontSize: '14px' }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ marginBottom: '90px', color: '#4a5738' }}>Mengetahui,</p>
            <p style={{ fontWeight: 'bold', borderBottom: '1px solid #2c3521', paddingBottom: '2px', display: 'inline-block', width: '200px' }}>&nbsp;</p>
            <p style={{ margin: '5px 0 0 0', color: '#4a5738' }}>Pimpinan / Manager</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ marginBottom: '90px', color: '#4a5738' }}>Dibuat Oleh,</p>
            <p style={{ fontWeight: 'bold', borderBottom: '1px solid #2c3521', paddingBottom: '2px', display: 'inline-block', width: '200px' }}>Admin Penimbangan</p>
            <p style={{ margin: '5px 0 0 0', color: '#4a5738' }}>Operator Timbangan</p>
          </div>
        </div>
      </div>
    );
  }
);

PrintableRecap.displayName = 'PrintableRecap';
export default PrintableRecap;
