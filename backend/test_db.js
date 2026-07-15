require('dotenv').config();
const prisma = require('./src/config/db');

async function main() {
  try {
    console.log('Connecting to database...');
    const count = await prisma.user.count();
    console.log('User count:', count);
    const users = await prisma.user.findMany({ take: 10 });
    console.log('Sample users:', users.map(u => ({ id: u.id, email: u.email, role: u.role })));
  } catch (error) {
    console.error('Database connection error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
