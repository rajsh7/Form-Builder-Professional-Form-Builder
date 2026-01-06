const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany();
  
  if (users.length === 0) {
    console.log('❌ No users in database!');
    console.log('Run: node scripts/create-user.js');
  } else {
    console.log('✅ Users found:');
    users.forEach(user => {
      console.log('---');
      console.log('Email:', user.email);
      console.log('Name:', user.name);
      console.log('Has Password:', !!user.password);
    });
  }
}

main()
  .catch((e) => console.error('Error:', e))
  .finally(async () => await prisma.$disconnect());