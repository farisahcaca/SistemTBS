"use server";

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function addSupplier(data: FormData) {
  await prisma.supplier.create({
    data: {
      nama: data.get('nama') as string,
      no_hp: data.get('no_hp') as string,
      alamat: data.get('alamat') as string,
      nama_kebun: data.get('nama_kebun') as string,
      no_rekening: data.get('no_rekening') as string,
      nama_bank: data.get('nama_bank') as string,
    }
  });
  revalidatePath('/supplier');
}

export async function updateSupplier(id: string, data: FormData) {
  await prisma.supplier.update({
    where: { id },
    data: {
      nama: data.get('nama') as string,
      no_hp: data.get('no_hp') as string,
      alamat: data.get('alamat') as string,
      nama_kebun: data.get('nama_kebun') as string,
      no_rekening: data.get('no_rekening') as string,
      nama_bank: data.get('nama_bank') as string,
    }
  });
  revalidatePath('/supplier');
}

export async function deleteSupplier(id: string) {
  try {
    await prisma.supplier.delete({
      where: { id }
    });
    revalidatePath('/supplier');
    return { success: true };
  } catch (error: any) {
    if (error.code === 'P2003') {
      return { success: false, error: 'Gagal menghapus: Supplier ini masih terhubung dengan data Kendaraan atau Transaksi.' };
    }
    return { success: false, error: 'Terjadi kesalahan saat menghapus data supplier.' };
  }
}
