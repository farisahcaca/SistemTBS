const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const count = await prisma.transaksi.count();
    console.log('Count:', count);
    const all = await prisma.transaksi.findMany();
    console.log(all.map(t => t.no_transaksi));
  } catch(e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
