import { PrismaClient, Gender, Interest, Intention, StockExperience } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create sample users with profiles
  const users = [
    {
      email: 'maria@example.com',
      emailVerified: new Date(),
      profile: {
        displayName: 'María',
        dateOfBirth: new Date('1995-03-15'),
        age: 29,
        gender: Gender.FEMALE,
        city: 'Madrid',
        state: 'Madrid',
        hasChildren: false,
        stockExperience: StockExperience.INTERMEDIATE,
        bio: 'Apasionada por el trading y las inversiones a largo plazo. Me encanta analizar gráficos y buscar oportunidades. También disfruto de la fotografía y viajar.',
        photoUrl: null,
        profileComplete: true,
      },
      preferences: {
        interest: Interest.MEN,
        intention: Intention.SERIOUS,
        minAge: 25,
        maxAge: 40,
      },
    },
    {
      email: 'carlos@example.com',
      emailVerified: new Date(),
      profile: {
        displayName: 'Carlos',
        dateOfBirth: new Date('1990-07-22'),
        age: 34,
        gender: Gender.MALE,
        city: 'Barcelona',
        state: 'Cataluña',
        hasChildren: false,
        stockExperience: StockExperience.ADVANCED,
        bio: 'Inversor profesional desde hace 10 años. Especializado en day trading y opciones. Busco alguien con quien compartir estrategias y experiencias.',
        photoUrl: null,
        profileComplete: true,
      },
      preferences: {
        interest: Interest.WOMEN,
        intention: Intention.CASUAL,
        minAge: 25,
        maxAge: 35,
      },
    },
    {
      email: 'laura@example.com',
      emailVerified: new Date(),
      profile: {
        displayName: 'Laura',
        dateOfBirth: new Date('1997-11-08'),
        age: 27,
        gender: Gender.FEMALE,
        city: 'Valencia',
        state: 'Comunidad Valenciana',
        hasChildren: false,
        stockExperience: StockExperience.BEGINNER,
        bio: 'Empezando mi camino en el mundo de las inversiones. Me fascina aprender sobre finanzas y busco personas que compartan esta pasión.',
        photoUrl: null,
        profileComplete: true,
      },
      preferences: {
        interest: Interest.EVERYONE,
        intention: Intention.FRIENDS,
        minAge: 24,
        maxAge: 35,
      },
    },
    {
      email: 'david@example.com',
      emailVerified: new Date(),
      profile: {
        displayName: 'David',
        dateOfBirth: new Date('1988-05-30'),
        age: 36,
        gender: Gender.MALE,
        city: 'Sevilla',
        state: 'Andalucía',
        hasChildren: true,
        stockExperience: StockExperience.EXPERT,
        bio: 'Trader experimentado y mentor. Me apasiona enseñar sobre análisis técnico y gestión de riesgos. Busco conexiones genuinas.',
        photoUrl: null,
        profileComplete: true,
      },
      preferences: {
        interest: Interest.WOMEN,
        intention: Intention.SERIOUS,
        minAge: 28,
        maxAge: 42,
      },
    },
    {
      email: 'ana@example.com',
      emailVerified: new Date(),
      profile: {
        displayName: 'Ana',
        dateOfBirth: new Date('1994-09-17'),
        age: 30,
        gender: Gender.FEMALE,
        city: 'Bilbao',
        state: 'País Vasco',
        hasChildren: false,
        stockExperience: StockExperience.ADVANCED,
        bio: 'Analista financiera de día, day trader de noche. Me encanta la volatilidad del mercado y las emociones del trading en vivo.',
        photoUrl: null,
        profileComplete: true,
      },
      preferences: {
        interest: Interest.MEN,
        intention: Intention.CASUAL,
        minAge: 28,
        maxAge: 38,
      },
    },
  ];

  const createdUsers = [];

  for (const userData of users) {
    const user = await prisma.user.create({
      data: {
        email: userData.email,
        emailVerified: userData.emailVerified,
        isActive: true,
        profile: {
          create: userData.profile,
        },
        preferences: {
          create: userData.preferences,
        },
      },
      include: {
        profile: true,
        preferences: true,
      },
    });

    createdUsers.push(user);
    console.log(`✅ Created user: ${user.profile?.displayName}`);
  }

  // Create some decisions and matches
  // María likes Carlos
  await prisma.decision.create({
    data: {
      fromUserId: createdUsers[0].id,
      toUserId: createdUsers[1].id,
      isLike: true,
    },
  });

  // Carlos likes María (creates match)
  await prisma.decision.create({
    data: {
      fromUserId: createdUsers[1].id,
      toUserId: createdUsers[0].id,
      isLike: true,
    },
  });

  const [user1, user2] = [createdUsers[0].id, createdUsers[1].id].sort();
  const match1 = await prisma.match.create({
    data: {
      user1Id: user1,
      user2Id: user2,
      conversation: {
        create: {},
      },
    },
    include: {
      conversation: true,
    },
  });

  // Add some messages
  await prisma.message.createMany({
    data: [
      {
        conversationId: match1.conversation!.id,
        senderId: createdUsers[0].id,
        content: '¡Hola Carlos! Me encanta tu experiencia en trading 📈',
      },
      {
        conversationId: match1.conversation!.id,
        senderId: createdUsers[1].id,
        content: 'Hola María! Gracias, veo que también te apasiona el mundo de las inversiones 😊',
      },
      {
        conversationId: match1.conversation!.id,
        senderId: createdUsers[0].id,
        content: '¿Qué estrategias usas principalmente?',
      },
    ],
  });

  console.log('✅ Created match between María and Carlos with messages');

  // Laura likes David
  await prisma.decision.create({
    data: {
      fromUserId: createdUsers[2].id,
      toUserId: createdUsers[3].id,
      isLike: true,
    },
  });

  // David dislikes Laura
  await prisma.decision.create({
    data: {
      fromUserId: createdUsers[3].id,
      toUserId: createdUsers[2].id,
      isLike: false,
    },
  });

  console.log('✅ Created decisions (no match) between Laura and David');

  // Ana likes Carlos
  await prisma.decision.create({
    data: {
      fromUserId: createdUsers[4].id,
      toUserId: createdUsers[1].id,
      isLike: true,
    },
  });

  console.log('✅ Created decision from Ana to Carlos');

  console.log('');
  console.log('🎉 Seed completed successfully!');
  console.log('');
  console.log('📊 Summary:');
  console.log(`   - ${users.length} users created`);
  console.log('   - 1 match created (María ↔ Carlos)');
  console.log('   - 3 messages created');
  console.log('   - 4 decisions created');
  console.log('');
  console.log('💡 You can now:');
  console.log('   1. Run `npm run dev` to start the app');
  console.log('   2. Login with Google (will create your own user)');
  console.log('   3. Complete onboarding');
  console.log('   4. See the seeded profiles in the feed');
  console.log('');
  console.log('📝 Note: Seeded users have no photos. You can add them via Prisma Studio:');
  console.log('   npx prisma studio');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
