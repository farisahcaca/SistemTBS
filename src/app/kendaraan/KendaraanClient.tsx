"use client";

import { useState } from 'react';
import { Kendaraan, Supplier } from '@prisma/client';
import { Plus, Edit2, Trash2, Search, X } from 'lucide-react';
import { addKendaraan, updateKendaraan, deleteKendaraan } from './actions';

type KendaraanWithSupplier = Kendaraan & { supplier: { nama: string } };

export default function KendaraanClient({ 
  initialData, 
  suppliers 
}: { 
  initialData: KendaraanWithSupplier[],
  suppliers: Pick<Supplier, 'id' | 'nama'>[]
}) {
  const [kendaraan, setKendaraan] = useState(initialData);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    plat_nomor: '',
    jenis_kendaraan: 'TRUK',
    nama_sopir: '',
    supplier_id: '',
  });

  const filteredKendaraan = kendaraan.filter(k => 
    k.plat_nomor.toLowerCase().includes(search.toLowerCase()) || 
    (k.nama_sopir && k.nama_sopir.toLowerCase().includes(search.toLowerCase())) ||
    k.supplier.nama.toLowerCase().includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ plat_nomor: '', jenis_kendaraan: 'TRUK', nama_sopir: '', supplier_id: suppliers[0]?.id || '' });
    setIsModalOpen(true);
  };

  const openEditModal = (k: KendaraanWithSupplier) => {
    setEditingId(k.id);
    setFormData({
      plat_nomor: k.plat_nomor,
      jenis_kendaraan: k.jenis_kendaraan,
      nama_sopir: k.nama_sopir || '',
      supplier_id: k.supplier_id,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data kendaraan ini?')) {
      const result = await deleteKendaraan(id);
      if (result && result.error) {
        alert(result.error);
      } else {
        setKendaraan(kendaraan.filter(k => k.id !== id));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => data.append(key, value));

    if (editingId) {
      await updateKendaraan(editingId, data);
    } else {
      await addKendaraan(data);
    }
    setIsModalOpen(false);
    window.location.reload(); // Refresh data from server component
  };

  return (
    <div className="card" style={{ padding: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', width: '100%', maxWidth: '320px' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-light)', pointerEvents: 'none' }} />
          <input 
            type="text" 
            placeholder="Cari plat nomor atau sopir..." 
            className="form-input" 
            style={{ paddingLeft: '2.5rem' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" onClick={openAddModal} style={{ height: '42px' }}>
          <Plus size={16} /> Tambah Kendaraan
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Plat Nomor</th>
              <th>Jenis Kendaraan</th>
              <th>Nama Sopir</th>
              <th>Supplier (Pemilik)</th>
              <th style={{ width: '100px' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredKendaraan.length > 0 ? (
              filteredKendaraan.map(k => (
                <tr key={k.id}>
                  <td>
                    <span style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '0.9375rem', color: 'var(--color-text-main)' }}>
                      {k.plat_nomor}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-success" style={{ textTransform: 'capitalize' }}>
                      {k.jenis_kendaraan.toLowerCase().replace('_', ' ')}
                    </span>
                  </td>
                  <td>{k.nama_sopir || '-'}</td>
                  <td>{k.supplier.nama}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.375rem' }}>
                      <button 
                        style={{ color: 'var(--color-warning)', padding: '0.375rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-warning-light)' }}
                        onClick={() => openEditModal(k)} title="Edit Kendaraan"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button 
                        style={{ color: 'var(--color-danger)', padding: '0.375rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-danger-light)' }}
                        onClick={() => handleDelete(k.id)} title="Hapus Kendaraan"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-light)' }}>
                  Tidak ada data kendaraan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.3)', backdropFilter: 'blur(8px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="card" style={{ width: '100%', maxWidth: '440px', padding: '2rem', boxShadow: 'var(--shadow-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{editingId ? 'Edit Kendaraan' : 'Tambah Kendaraan'}</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ color: 'var(--color-text-muted)', width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--color-surface-hover)' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Plat Nomor *</label>
                <input type="text" className="form-input" required placeholder="Contoh: BM 1234 XX" value={formData.plat_nomor} onChange={(e) => setFormData({...formData, plat_nomor: e.target.value.toUpperCase()})} />
              </div>
              
              <div className="form-group">
                <label className="form-label">Jenis Kendaraan *</label>
                <select className="form-input" required value={formData.jenis_kendaraan} onChange={(e) => setFormData({...formData, jenis_kendaraan: e.target.value})}>
                  <option value="TRUK">Truk</option>
                  <option value="PICK_UP">Pick Up</option>
                  <option value="COLT_DIESEL">Colt Diesel</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Nama Sopir</label>
                <input type="text" className="form-input" placeholder="Masukkan nama sopir utama" value={formData.nama_sopir} onChange={(e) => setFormData({...formData, nama_sopir: e.target.value})} />
              </div>

              <div className="form-group">
                <label className="form-label">Supplier (Pemilik) *</label>
                <select className="form-input" required value={formData.supplier_id} onChange={(e) => setFormData({...formData, supplier_id: e.target.value})}>
                  <option value="" disabled>Pilih Supplier</option>
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.nama}</option>
                  ))}
                </select>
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
