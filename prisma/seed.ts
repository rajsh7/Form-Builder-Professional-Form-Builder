import { PrismaClient, FieldType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed with Clerk setup...');

  const clerkUserId1 = 'user_33uPOmIIg8CwlxlYYsNoLtZfd81';
  const clerkUserId2 = 'user_3pqr456def';

  // Hash a default password
  const defaultPassword = await bcrypt.hash('defaultPassword123', 12);

  // Create dummy users in Prisma (linked to Clerk)
  const user1 = await prisma.user.upsert({
    where: { id: clerkUserId1 },
    update: {},
    create: {
      id: clerkUserId1,
      name: 'Raj Sharma',
      email: `user1_${clerkUserId1}@example.com`, // unique email
      password: defaultPassword,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { id: clerkUserId2 },
    update: {},
    create: {
      id: clerkUserId2,
      name: 'Test User',
      email: `user2_${clerkUserId2}@example.com`,
      password: defaultPassword,
    },
  });

  console.log('✅ Clerk users synced in Prisma');

  // Sample Forms
  const formsData = [
    {
      user: user1,
      title: 'Contact Us',
      description: 'Reach out for inquiries or support.',
      published: true,
      fields: [
        { label: 'Full Name', type: FieldType.TEXT, placeholder: 'Enter your name', required: true, order: 1 },
        { label: 'Email', type: FieldType.EMAIL, placeholder: 'you@example.com', required: true, order: 2 },
        { label: 'Message', type: FieldType.TEXTAREA, placeholder: 'Type your message...', required: true, order: 3 },
      ],
    },
    {
      user: user1,
      title: 'Feedback Form',
      description: 'Help us improve our platform',
      published: true,
      fields: [
        { label: 'Overall Experience', type: FieldType.RADIO, required: true, options: { choices: ['Excellent', 'Good', 'Average', 'Poor'] }, order: 1 },
        { label: 'Suggestions', type: FieldType.TEXTAREA, placeholder: 'Any improvement ideas?', required: false, order: 2 },
      ],
    },
    {
      user: user2,
      title: 'Event Registration',
      description: 'Sign up for our upcoming events',
      published: false,
      fields: [
        { label: 'Full Name', type: FieldType.TEXT, required: true, placeholder: 'Enter your full name', order: 1 },
        { label: 'Email Address', type: FieldType.EMAIL, required: true, placeholder: 'your@email.com', order: 2 },
        { label: 'Ticket Type', type: FieldType.SELECT, required: true, options: { choices: ['Standard', 'VIP', 'Student'] }, order: 3 },
      ],
    },
    {
      user: user2,
      title: 'Job Application',
      description: 'Apply for open positions',
      published: true,
      fields: [
        { label: 'Full Name', type: FieldType.TEXT, placeholder: 'Enter your name', required: true, order: 1 },
        { label: 'Email Address', type: FieldType.EMAIL, placeholder: 'you@example.com', required: true, order: 2 },
        { label: 'Resume', type: FieldType.FILE, required: false, order: 3 },
        { label: 'Cover Letter', type: FieldType.TEXTAREA, placeholder: 'Write a brief note...', required: false, order: 4 },
      ],
    },
  ];

  for (const formData of formsData) {
    const form = await prisma.form.create({
      data: {
        title: formData.title,
        description: formData.description,
        userId: formData.user.id,
        published: formData.published,
        fields: { create: formData.fields },
      },
    });
    console.log(`✅ Created: ${form.title}`);
  }

  console.log('\n🎉 Clerk-based form seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
