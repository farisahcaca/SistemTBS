"use client";

import { useState } from 'react';
import { HargaSawit } from '@prisma/client';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { addHarga, updateHarga, deleteHarga } from './actions';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';

export default function HargaClient({ initialData }: { initialData: HargaSawit[] }) {
  const [hargaList, setHargaList] = useState(initialData);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    tanggal: '',
    harga_per_kg: '',
  });

  const openAddModal = () => {
    setEditingId(null);
    const today = new Date().toISOString().split('T')[0];
    setFormData({ tanggal: today, harga_per_kg: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (h: HargaSawit) => {
    setEditingId(h.id);
    const dateStr = new Date(h.tanggal).toISOString().split('T')[0];
    setFormData({
      tanggal: dateStr,
      harga_per_kg: h.harga_per_kg.toString(),
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data harga ini?')) {
      await deleteHarga(id);
      setHargaList(hargaList.filter(h => h.id !== id));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => data.append(key, value));

    if (editingId) {
      await updateHarga(editingId, data);
    } else {
      await addHarga(data);
    }
    setIsModalOpen(false);
    window.location.reload();
  };

  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  });

  return (
    <div className="card" style={{ padding: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Riwayat Harga</h2>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} /> Tambah Harga
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Harga per Kg</th>
              <th style={{ width: '100px' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {hargaList.length > 0 ? (
              hargaList.map((h, idx) => (
                <tr key={h.id}>
                  <td style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                    {format(new Date(h.tanggal), 'dd MMMM yyyy', { locale: localeId })}
                    {idx === 0 && <span className="badge badge-success" style={{ marginLeft: '0.5rem' }}>Terbaru</span>}
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                    {formatter.format(h.harga_per_kg)}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.375rem' }}>
                      {(() => {
                        const todayLocal = new Date();
                        todayLocal.setHours(0, 0, 0, 0);
                        const dataDate = new Date(h.tanggal);
                        dataDate.setHours(0, 0, 0, 0);
                        const isToday = todayLocal.getTime() === dataDate.getTime();
                        
                        return isToday ? (
                          <button 
                            style={{ color: 'var(--color-warning)', padding: '0.375rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-warning-light)', border: 'none', cursor: 'pointer' }}
                            onClick={() => openEditModal(h)} title="Edit Harga (Khusus Hari Ini)"
                          >
                            <Edit2 size={15} />
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontStyle: 'italic', padding: '0.25rem 0' }}>Dikunci</span>
                        );
                      })()}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3} style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-light)' }}>
                  Tidak ada data harga.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.3)', backdropFilter: 'blur(8px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="card" style={{ width: '100%', maxWidth: '400px', padding: '2rem', boxShadow: 'var(--shadow-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{editingId ? 'Edit Harga' : 'Tambah Harga'}</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ color: 'var(--color-text-muted)', width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--color-surface-hover)' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Tanggal *</label>
                <input type="date" className="form-input" required value={formData.tanggal} onChange={(e) => setFormData({...formData, tanggal: e.target.value})} />
              </div>
              
              <div className="form-group">
                <label className="form-label">Harga per Kg (Rp) *</label>
                <input type="number" className="form-input" required min="0" step="10" placeholder="Contoh: 3100" value={formData.harga_per_kg} onChange={(e) => setFormData({...formData, harga_per_kg: e.target.value})} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Batal</button>
                <button type="submit" className="btn btn-primary">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
