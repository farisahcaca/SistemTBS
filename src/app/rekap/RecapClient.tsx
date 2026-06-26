"use client";

import { useState, useRef } from 'react';
import { Supplier, Transaksi, Kendaraan, Grading } from '@prisma/client';
import { Printer, Download } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import PrintableRecap from '@/components/PrintableRecap';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

type TransaksiComplete = Transaksi & { 
  kendaraan: Kendaraan, 
  supplier: Supplier,
  grading: Grading | null
};

export default function RecapClient({ 
  suppliers, 
  allTransaksi 
}: { 
  suppliers: Supplier[],
  allTransaksi: TransaksiComplete[]
}) {
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Rekap_TBS_${selectedSupplierId || 'Semua'}_${startDate}_${endDate}`,
  });

  // Filter Data
  const filteredTransaksi = allTransaksi.filter(t => {
    let match = true;
    if (selectedSupplierId && t.supplier_id !== selectedSupplierId) {
      match = false;
    }
    if (startDate) {
      const tDate = new Date(t.tanggal).toISOString().split('T')[0];
      if (tDate < startDate) match = false;
    }
    if (endDate) {
      const tDate = new Date(t.tanggal).toISOString().split('T')[0];
      if (tDate > endDate) match = false;
    }
    return match;
  });

  const selectedSupplier = suppliers.find(s => s.id === selectedSupplierId) || null;

  const totalTonase = filteredTransaksi.reduce((sum, t) => sum + t.berat_netto, 0);
  const totalNilai = filteredTransaksi.reduce((sum, t) => sum + (t.grading?.nilai_setelah_potongan || t.total_nilai), 0);

  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  });

  const handleDownloadPdf = () => {
    const doc = new jsPDF();
    const tableColumn = ["Tanggal", "Kendaraan", "Netto (Kg)", "Potongan", "Harga/Kg", "Nilai Buah (Rp)"];
    const tableRows: any[] = [];

    filteredTransaksi.forEach(t => {
      const rowData = [
        format(new Date(t.tanggal), 'dd MMM yyyy', { locale: localeId }),
        t.kendaraan.plat_nomor,
        t.berat_netto.toLocaleString('id-ID'),
        `${t.grading?.total_potongan_persen || 0}%`,
        formatter.format(t.harga_per_kg),
        formatter.format(t.grading?.nilai_setelah_potongan || t.total_nilai)
      ];
      tableRows.push(rowData);
    });

    // Add total row
    tableRows.push([
      { content: 'TOTAL KESELURUHAN :', colSpan: 2, styles: { halign: 'right', fontStyle: 'bold', textColor: [44, 53, 33] } },
      { content: `${totalTonase.toLocaleString('id-ID')} Kg`, styles: { fontStyle: 'bold', textColor: [44, 53, 33] } },
      { content: '', colSpan: 2 },
      { content: formatter.format(totalNilai), styles: { fontStyle: 'bold', textColor: [85, 107, 47] } }
    ]);

    doc.setFontSize(20);
    doc.setTextColor(85, 107, 47); // Moss green
    doc.text("REKAP SETORAN TBS", 14, 22);
    
    doc.setFontSize(11);
    doc.setTextColor(74, 87, 56);
    doc.text("PT. PALM TBS MAKMUR JAYA", 14, 30);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Tanggal Cetak: ${format(new Date(), 'dd MMMM yyyy HH:mm', { locale: localeId })}`, 140, 22);

    doc.setFontSize(10);
    doc.setTextColor(44, 53, 33);
    doc.text(`Nama Supplier : ${selectedSupplier ? selectedSupplier.nama : 'Semua Supplier'}`, 14, 45);
    doc.text(`Periode       : ${startDate ? format(new Date(startDate), 'dd MMM yyyy', { locale: localeId }) : '-'} s/d ${endDate ? format(new Date(endDate), 'dd MMM yyyy', { locale: localeId }) : '-'}`, 14, 52);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 60,
      theme: 'grid',
      headStyles: { fillColor: [85, 107, 47], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [250, 252, 248] },
      styles: { fontSize: 9, cellPadding: 4 },
      columnStyles: {
        2: { halign: 'right' },
        3: { halign: 'right' },
        4: { halign: 'right' },
        5: { halign: 'right', fontStyle: 'bold', textColor: [85, 107, 47] }
      }
    });

    const finalY = (doc as any).lastAutoTable.finalY || 60;
    
    doc.setFontSize(10);
    doc.text("Mengetahui,", 40, finalY + 30, { align: "center" });
    doc.text("Pimpinan / Manager", 40, finalY + 60, { align: "center" });
    
    doc.text("Dibuat Oleh,", 170, finalY + 30, { align: "center" });
    doc.text("Admin Penimbangan", 170, finalY + 60, { align: "center" });

    doc.save(`Rekap_TBS_${selectedSupplierId || 'Semua'}_${startDate}_${endDate}.pdf`);
  };

  return (
    <>
      {/* Filter Section */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Pilih Supplier</label>
            <select 
              className="form-input" 
              value={selectedSupplierId}
              onChange={(e) => setSelectedSupplierId(e.target.value)}
            >
              <option value="">Semua Supplier</option>
              {suppliers.map(s => (
                <option key={s.id} value={s.id}>{s.nama}</option>
              ))}
            </select>
          </div>
          
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Dari Tanggal</label>
            <input 
              type="date" 
              className="form-input" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Sampai Tanggal</label>
            <input 
              type="date" 
              className="form-input" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
            <button 
              className="btn" 
              onClick={handlePrint}
              disabled={filteredTransaksi.length === 0}
              style={{ height: '42px', flex: 1, backgroundColor: 'var(--color-surface-hover)', border: '1px solid var(--color-border)', color: 'var(--color-text-main)' }}
            >
              <Printer size={16} /> Cetak
            </button>
            <button 
              className="btn btn-primary" 
              onClick={handleDownloadPdf}
              disabled={filteredTransaksi.length === 0}
              style={{ height: '42px', flex: 1 }}
            >
              <Download size={16} /> Unduh PDF
            </button>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ padding: '1.25rem', borderLeft: '4px solid var(--color-primary)' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontWeight: 600, marginBottom: '0.25rem' }}>Total Tonase</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text-main)' }}>
            {totalTonase.toLocaleString('id-ID')} <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--color-text-light)' }}>Kg</span>
          </div>
        </div>
        <div className="card" style={{ padding: '1.25rem', borderLeft: '4px solid var(--color-success)' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', fontWeight: 600, marginBottom: '0.25rem' }}>Total Nilai Pembayaran</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-success-hover)' }}>
            {formatter.format(totalNilai)}
          </div>
        </div>
      </div>

      {/* Table Result */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Kendaraan</th>
              <th>Supplier</th>
              <th style={{ textAlign: 'right' }}>Netto (Kg)</th>
              <th style={{ textAlign: 'center' }}>Potongan</th>
              <th style={{ textAlign: 'right' }}>Nilai Buah (Rp)</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransaksi.length > 0 ? (
              filteredTransaksi.map(t => (
                <tr key={t.id}>
                  <td style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                    {format(new Date(t.tanggal), 'dd MMM yyyy', { locale: localeId })}
                  </td>
                  <td>
                    <span style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '0.875rem' }}>
                      {t.kendaraan.plat_nomor}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{t.supplier.nama}</td>
                  <td style={{ fontWeight: 700, textAlign: 'right' }}>{t.berat_netto.toLocaleString('id-ID')}</td>
                  <td style={{ textAlign: 'center' }}>
                    {t.grading?.total_potongan_persen ? (
                      <span className="badge badge-danger">{t.grading.total_potongan_persen}%</span>
                    ) : (
                      <span className="badge badge-success">0%</span>
                    )}
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--color-primary)', textAlign: 'right' }}>
                    {formatter.format(t.grading?.nilai_setelah_potongan || t.total_nilai)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-light)' }}>
                  Tidak ada transaksi yang sesuai dengan filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Hidden component for printing */}
      <div style={{ display: 'none' }}>
        <PrintableRecap 
          ref={componentRef}
          supplier={selectedSupplier}
          startDate={startDate}
          endDate={endDate}
          transaksi={filteredTransaksi}
        />
      </div>
    </>
  );
}
