"use server";

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function addTransaksi(data: any) {
  // Get latest date or specific
  const tgl = data.tanggal ? new Date(data.tanggal) : new Date();
  
  // Generate no_transaksi
  const dateStr = tgl.toISOString().split('T')[0].replace(/-/g, '').substring(2); // YYMMDD
  
  const latestTransaksi = await prisma.transaksi.findFirst({
    where: {
      no_transaksi: {
        startsWith: `TRX-${dateStr}-`
      }
    },
    orderBy: {
      no_transaksi: 'desc'
    }
  });

  let nextSeq = 1;
  if (latestTransaksi) {
    const parts = latestTransaksi.no_transaksi.split('-');
    if (parts.length === 3) {
      const lastSeq = parseInt(parts[2], 10);
      if (!isNaN(lastSeq)) {
        nextSeq = lastSeq + 1;
      }
    }
  }

  const no_transaksi = `TRX-${dateStr}-${nextSeq.toString().padStart(3, '0')}`;

  const transaksi = await prisma.transaksi.create({
    data: {
      no_transaksi,
      tanggal: tgl,
      supplier_id: data.supplier_id,
      kendaraan_id: data.kendaraan_id,
      nama_sopir: data.nama_sopir,
      berat_bruto: parseFloat(data.berat_bruto),
      berat_tara: parseFloat(data.berat_tara),
      berat_netto: parseFloat(data.berat_netto),
      harga_per_kg: parseFloat(data.harga_per_kg),
      total_nilai: parseFloat(data.total_nilai),
      grading: {
        create: {
          persen_mentah: parseFloat(data.persen_mentah || '0'),
          persen_lewat_matang: parseFloat(data.persen_lewat_matang || '0'),
          persen_sampah: parseFloat(data.persen_sampah || '0'),
          persen_tangkai_panjang: parseFloat(data.persen_tangkai_panjang || '0'),
          total_potongan_persen: parseFloat(data.total_potongan_persen || '0'),
          nilai_setelah_potongan: parseFloat(data.nilai_setelah_potongan || '0'),
        }
      }
    }
  });

  revalidatePath('/transaksi');
  revalidatePath('/');
}

export async function deleteTransaksi(id: string) {
  await prisma.transaksi.delete({
    where: { id }
  });
  revalidatePath('/transaksi');
  revalidatePath('/');
}
