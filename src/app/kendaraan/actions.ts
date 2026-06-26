"use server";

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function addKendaraan(data: FormData) {
  await prisma.kendaraan.create({
    data: {
      plat_nomor: data.get('plat_nomor') as string,
      jenis_kendaraan: data.get('jenis_kendaraan') as any,
      nama_sopir: data.get('nama_sopir') as string,
      supplier_id: data.get('supplier_id') as string,
    }
  });
  revalidatePath('/kendaraan');
}

export async function updateKendaraan(id: string, data: FormData) {
  await prisma.kendaraan.update({
    where: { id },
    data: {
      plat_nomor: data.get('plat_nomor') as string,
      jenis_kendaraan: data.get('jenis_kendaraan') as any,
      nama_sopir: data.get('nama_sopir') as string,
      supplier_id: data.get('supplier_id') as string,
    }
  });
  revalidatePath('/kendaraan');
}

export async function deleteKendaraan(id: string) {
  try {
    await prisma.kendaraan.delete({
      where: { id }
    });
    revalidatePath('/kendaraan');
    return { success: true };
  } catch (error: any) {
    if (error.code === 'P2003') {
      return { success: false, error: 'Gagal menghapus: Kendaraan ini masih terhubung dengan data Transaksi.' };
    }
    return { success: false, error: 'Terjadi kesalahan saat menghapus data kendaraan.' };
  }
}
