import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Mengambil data supplier...');
  const suppliers = await prisma.supplier.findMany();
  
  if (suppliers.length === 0) {
    console.log('Tidak ada supplier! Silakan tambahkan supplier dulu.');
    return;
  }
  
  // Ambil supplier terakhir yang baru ditambahkan (Farisah)
  const supplier = suppliers[suppliers.length - 1];

  console.log(`Membuat 2 data Kendaraan baru untuk supplier: ${supplier.nama}...`);
  const kendaraan = await Promise.all([
    prisma.kendaraan.create({
      data: {
        plat_nomor: 'BM 8899 XX',
        jenis_kendaraan: 'PICK_UP',
        nama_sopir: 'Bambang',
        supplier_id: supplier.id
      }
    }),
    prisma.kendaraan.create({
      data: {
        plat_nomor: 'BM 7766 YY',
        jenis_kendaraan: 'TRUK',
        nama_sopir: 'Supri',
        supplier_id: supplier.id
      }
    })
  ]);

  console.log('Mengecek data Harga Sawit...');
  let hargaHarian = await prisma.hargaSawit.findMany({
    orderBy: { tanggal: 'desc' },
    take: 3
  });
  
  if (hargaHarian.length === 0) {
    const hariIni = new Date();
    hariIni.setHours(0, 0, 0, 0);
    const harga = await prisma.hargaSawit.create({
      data: {
        tanggal: hariIni,
        harga_per_kg: 2400
      }
    });
    hargaHarian = [harga];
  }

  console.log('Membuat data Transaksi...');
  const hariIni = new Date();
  
  for (let i = 0; i < 5; i++) {
    const hariMundur = Math.floor(Math.random() * hargaHarian.length);
    const tanggalTransaksi = new Date(hariIni);
    tanggalTransaksi.setDate(tanggalTransaksi.getDate() - hariMundur);
    tanggalTransaksi.setHours(8 + Math.floor(Math.random() * 8), Math.floor(Math.random() * 60), 0, 0);
    
    const kdrn = kendaraan[Math.floor(Math.random() * kendaraan.length)];
    const hargaPerKg = hargaHarian[hariMundur].harga_per_kg;

    const beratBruto = Math.floor(Math.random() * (8000 - 3000 + 1)) + 3000;
    const beratTara = Math.floor(Math.random() * (2000 - 1000 + 1)) + 1000;
    const beratNetto = beratBruto - beratTara;

    const pMentah = Math.random() * 2;
    const pLebat = Math.random() * 1;
    const pSampah = Math.random() * 1;
    const pTangkai = Math.random() * 0.5;
    
    const totalPotonganPersen = pMentah + pLebat + pSampah + pTangkai;
    const potonganKg = beratNetto * (totalPotonganPersen / 100);
    const nettoSetelahPotongan = beratNetto - potonganKg;
    const nilaiSetelahPotongan = nettoSetelahPotongan * hargaPerKg;

    await prisma.transaksi.create({
      data: {
        no_transaksi: `TRX-${tanggalTransaksi.getTime().toString().slice(-6)}-NEW-${i}`,
        tanggal: tanggalTransaksi,
        supplier_id: supplier.id,
        kendaraan_id: kdrn.id,
        nama_sopir: kdrn.nama_sopir,
        berat_bruto: beratBruto,
        berat_tara: beratTara,
        berat_netto: beratNetto,
        harga_per_kg: hargaPerKg,
        total_nilai: nilaiSetelahPotongan,
        grading: {
          create: {
            persen_mentah: Number(pMentah.toFixed(2)),
            persen_lewat_matang: Number(pLebat.toFixed(2)),
            persen_sampah: Number(pSampah.toFixed(2)),
            persen_tangkai_panjang: Number(pTangkai.toFixed(2)),
            total_potongan_persen: Number(totalPotonganPersen.toFixed(2)),
            nilai_setelah_potongan: Number(nilaiSetelahPotongan.toFixed(2))
          }
        }
      }
    });
  }

  console.log('Selesai menambahkan kendaraan dan transaksi baru!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
