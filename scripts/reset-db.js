const { PrismaClient } = require('@prisma/client');
const { execSync } = require('child_process');

const prisma = new PrismaClient();

async function main() {
  console.log('🗑️  Resetting database...');
  
  try {
    // Delete all data in reverse order of dependencies
    await prisma.formSubmission.deleteMany();
    console.log('✅ Deleted all form submissions');
    
    await prisma.formField.deleteMany();
    console.log('✅ Deleted all form fields');
    
    await prisma.form.deleteMany();
    console.log('✅ Deleted all forms');
    
    await prisma.session.deleteMany();
    console.log('✅ Deleted all sessions');
    
    await prisma.account.deleteMany();
    console.log('✅ Deleted all accounts');
    
    await prisma.verificationToken.deleteMany();
    console.log('✅ Deleted all verification tokens');
    
    await prisma.user.deleteMany();
    console.log('✅ Deleted all users');
    
    console.log('\n🌱 Running seed script...');
    execSync('npx prisma db seed', { stdio: 'inherit' });
    
    console.log('\n🎉 Database reset complete!');
  } catch (error) {
    console.error('❌ Error resetting database:', error);
    process.exit(1);
  }
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  });