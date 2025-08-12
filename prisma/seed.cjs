const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('admin123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@local' },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@local',
      passwordHash,
      role: 'ADMIN',
    },
  });

  const defaults = ['VR', 'PC', 'PS5', 'Cockpit', 'Outros'];
  for (const name of defaults) {
    await prisma.serviceType.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  console.log('Seed concluído.');
}

main().finally(() => prisma.$disconnect());
