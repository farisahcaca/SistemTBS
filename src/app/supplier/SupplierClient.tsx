"use client";

import { useState } from 'react';
import { Supplier } from '@prisma/client';
import { Plus, Edit2, Trash2, Search, X } from 'lucide-react';
import { addSupplier, updateSupplier, deleteSupplier } from './actions';

export default function SupplierClient({ initialData }: { initialData: Supplier[] }) {
  const [suppliers, setSuppliers] = useState(initialData);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    nama: '',
    no_hp: '',
    alamat: '',
    nama_kebun: '',
    no_rekening: '',
    nama_bank: '',
  });

  const filteredSuppliers = suppliers.filter(s => 
    s.nama.toLowerCase().includes(search.toLowerCase()) || 
    (s.no_hp && s.no_hp.includes(search)) ||
    (s.nama_kebun && s.nama_kebun.toLowerCase().includes(search.toLowerCase()))
  );

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ nama: '', no_hp: '', alamat: '', nama_kebun: '', no_rekening: '', nama_bank: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (supplier: Supplier) => {
    setEditingId(supplier.id);
    setFormData({
      nama: supplier.nama,
      no_hp: supplier.no_hp || '',
      alamat: supplier.alamat || '',
      nama_kebun: supplier.nama_kebun || '',
      no_rekening: supplier.no_rekening || '',
      nama_bank: supplier.nama_bank || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data supplier ini?')) {
      const result = await deleteSupplier(id);
      if (result && result.error) {
        alert(result.error);
      } else {
        setSuppliers(suppliers.filter(s => s.id !== id));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => data.append(key, value));

    if (editingId) {
      await updateSupplier(editingId, data);
      setSuppliers(suppliers.map(s => s.id === editingId ? { ...s, ...formData } as Supplier : s));
    } else {
      await addSupplier(data);
      // Let's just do a simple reload to get new data for now, 
      // or we can rely on revalidatePath which updates the server component.
      window.location.reload(); 
    }
    setIsModalOpen(false);
  };

  return (
    <div className="card" style={{ padding: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', width: '100%', maxWidth: '320px' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-light)', pointerEvents: 'none' }} />
          <input 
            type="text" 
            placeholder="Cari supplier..." 
            className="form-input" 
            style={{ paddingLeft: '2.5rem' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" onClick={openAddModal} style={{ height: '42px' }}>
          <Plus size={16} /> Tambah Supplier
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Nama Supplier</th>
              <th>No HP</th>
              <th>Nama Kebun</th>
              <th>Alamat</th>
              <th>Bank / Rekening</th>
              <th style={{ width: '100px' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredSuppliers.length > 0 ? (
              filteredSuppliers.map(supplier => (
                <tr key={supplier.id}>
                  <td style={{ fontWeight: 700, color: 'var(--color-text-main)' }}>{supplier.nama}</td>
                  <td>{supplier.no_hp || '-'}</td>
                  <td>{supplier.nama_kebun || '-'}</td>
                  <td>{supplier.alamat || '-'}</td>
                  <td>
                    {supplier.nama_bank ? (
                      <span className="badge" style={{ backgroundColor: 'var(--color-surface-hover)', color: 'var(--color-text-muted)', marginRight: '0.25rem', fontWeight: 600 }}>{supplier.nama_bank}</span>
                    ) : ''} 
                    <span style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>{supplier.no_rekening || '-'}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.375rem' }}>
                      <button 
                        style={{ 
                          color: 'var(--color-warning)', 
                          padding: '0.375rem', 
                          borderRadius: 'var(--radius-md)', 
                          backgroundColor: 'var(--color-warning-light)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'var(--color-warning)';
                          e.currentTarget.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'var(--color-warning-light)';
                          e.currentTarget.style.color = 'var(--color-warning)';
                        }}
                        onClick={() => openEditModal(supplier)}
                        title="Edit Supplier"
                      >
                        <Edit2 size={15} />
                      </button>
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
                        onClick={() => handleDelete(supplier.id)}
                        title="Hapus Supplier"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-light)' }}>
                  Tidak ada data supplier.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.3)', 
          backdropFilter: 'blur(8px)',
          zIndex: 50,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '1rem'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '2rem', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--color-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text-main)' }}>
                {editingId ? 'Edit Supplier' : 'Tambah Supplier'}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)} 
                style={{ 
                  color: 'var(--color-text-muted)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-surface-hover)'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-text-main)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-muted)'}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Nama Supplier *</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required
                  placeholder="Masukkan nama supplier"
                  value={formData.nama}
                  onChange={(e) => setFormData({...formData, nama: e.target.value})}
                />
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">No HP</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Contoh: 0812..."
                    value={formData.no_hp}
                    onChange={(e) => setFormData({...formData, no_hp: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Nama Kebun</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Nama kebun sawit"
                    value={formData.nama_kebun}
                    onChange={(e) => setFormData({...formData, nama_kebun: e.target.value})}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Alamat</label>
                <textarea 
                  className="form-input" 
                  rows={2}
                  placeholder="Alamat lengkap supplier"
                  value={formData.alamat}
                  onChange={(e) => setFormData({...formData, alamat: e.target.value})}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Nama Bank</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Contoh: BCA, Mandiri"
                    value={formData.nama_bank}
                    onChange={(e) => setFormData({...formData, nama_bank: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">No Rekening</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Nomor rekening bank"
                    value={formData.no_rekening}
                    onChange={(e) => setFormData({...formData, no_rekening: e.target.value})}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary">
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
