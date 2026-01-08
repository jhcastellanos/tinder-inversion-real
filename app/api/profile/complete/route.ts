import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { calculateAge, uploadPhoto } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { personalData, preferences, photoData } = await req.json();

    // Calculate age
    const age = calculateAge(new Date(personalData.dateOfBirth));

    // Upload photo
    const photoUrl = await uploadPhoto(photoData);

    // Update profile
    await prisma.profile.update({
      where: { userId: session.user.id },
      data: {
        displayName: personalData.displayName,
        dateOfBirth: new Date(personalData.dateOfBirth),
        age,
        gender: personalData.gender,
        city: personalData.city,
        state: personalData.state,
        hasChildren: personalData.hasChildren,
        stockExperience: personalData.stockExperience,
        bio: personalData.bio,
        photoUrl,
        profileComplete: true,
      },
    });

    // Create or update preferences
    await prisma.preferences.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        interest: preferences.interest,
        intention: preferences.intention,
        minAge: preferences.minAge,
        maxAge: preferences.maxAge,
      },
      update: {
        interest: preferences.interest,
        intention: preferences.intention,
        minAge: preferences.minAge,
        maxAge: preferences.maxAge,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error completing profile:', error);
    return NextResponse.json(
      { error: 'Error al completar el perfil' },
      { status: 500 }
    );
  }
}
