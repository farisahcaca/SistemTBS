"use server";

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function addHarga(data: FormData) {
  const dateStr = data.get('tanggal') as string;
  const harga = parseFloat(data.get('harga_per_kg') as string);
  
  await prisma.hargaSawit.create({
    data: {
      tanggal: new Date(dateStr),
      harga_per_kg: harga,
    }
  });
  revalidatePath('/harga-harian');
}

export async function updateHarga(id: string, data: FormData) {
  const dateStr = data.get('tanggal') as string;
  const harga = parseFloat(data.get('harga_per_kg') as string);

  await prisma.hargaSawit.update({
    where: { id },
    data: {
      tanggal: new Date(dateStr),
      harga_per_kg: harga,
    }
  });
  revalidatePath('/harga-harian');
}

export async function deleteHarga(id: string) {
  await prisma.hargaSawit.delete({
    where: { id }
  });
  revalidatePath('/harga-harian');
}
