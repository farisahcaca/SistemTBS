import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Menghapus data lama...');
  await prisma.grading.deleteMany();
  await prisma.transaksi.deleteMany();
  await prisma.kendaraan.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.hargaSawit.deleteMany();

  console.log('Membuat data Supplier...');
  const suppliers = await Promise.all([
    prisma.supplier.create({
      data: {
        nama: 'Budi Santoso',
        no_hp: '081234567890',
        alamat: 'Jl. Merdeka No. 1, Medan',
        nama_kebun: 'Kebun Sawit Sejahtera',
        nama_bank: 'BCA',
        no_rekening: '1234567890',
      }
    }),
    prisma.supplier.create({
      data: {
        nama: 'Andi Wijaya',
        no_hp: '081298765432',
        alamat: 'Desa Suka Maju, Binjai',
        nama_kebun: 'Kebun Makmur',
        nama_bank: 'Mandiri',
        no_rekening: '0987654321',
      }
    }),
    prisma.supplier.create({
      data: {
        nama: 'Citra Lestari',
        no_hp: '085211223344',
        alamat: 'Jl. Sudirman, Langkat',
        nama_kebun: 'Kebun Indah',
        nama_bank: 'BRI',
        no_rekening: '1122334455',
      }
    })
  ]);

  console.log('Membuat data Kendaraan...');
  const kendaraan = await Promise.all([
    prisma.kendaraan.create({
      data: {
        plat_nomor: 'BM 1234 AB',
        jenis_kendaraan: 'TRUK',
        nama_sopir: 'Ujang',
        supplier_id: suppliers[0].id
      }
    }),
    prisma.kendaraan.create({
      data: {
        plat_nomor: 'BM 5678 CD',
        jenis_kendaraan: 'PICK_UP',
        nama_sopir: 'Asep',
        supplier_id: suppliers[1].id
      }
    }),
    prisma.kendaraan.create({
      data: {
        plat_nomor: 'BM 9012 EF',
        jenis_kendaraan: 'COLT_DIESEL',
        nama_sopir: 'Joko',
        supplier_id: suppliers[2].id
      }
    })
  ]);

  console.log('Membuat data Harga Sawit 3 hari terakhir...');
  const hariIni = new Date();
  const hargaHarian = [];
  
  for (let i = 2; i >= 0; i--) {
    const tanggal = new Date(hariIni);
    tanggal.setDate(tanggal.getDate() - i);
    tanggal.setHours(0, 0, 0, 0); 
    
    const harga = Math.floor(Math.random() * (2500 - 2200 + 1)) + 2200;
    
    hargaHarian.push(
      await prisma.hargaSawit.create({
        data: {
          tanggal,
          harga_per_kg: harga
        }
      })
    );
  }

  console.log('Membuat data Transaksi dan Grading...');
  
  for (let i = 0; i < 25; i++) {
    const hariMundur = Math.floor(Math.random() * 3);
    const tanggalTransaksi = new Date(hariIni);
    tanggalTransaksi.setDate(tanggalTransaksi.getDate() - hariMundur);
    tanggalTransaksi.setHours(8 + Math.floor(Math.random() * 8), Math.floor(Math.random() * 60), 0, 0);
    
    const supplierIndex = Math.floor(Math.random() * suppliers.length);
    const supplier = suppliers[supplierIndex];
    const kdrn = kendaraan[supplierIndex];
    
    const indexHarga = 2 - hariMundur;
    const hargaPerKg = hargaHarian[indexHarga].harga_per_kg;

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
        no_transaksi: `TRX-${tanggalTransaksi.getTime().toString().slice(-6)}-${i}`,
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

  console.log('Seeding Selesai! Data Dummy berhasil dimasukkan.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
