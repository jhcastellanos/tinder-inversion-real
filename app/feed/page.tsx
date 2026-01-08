'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/Button';
import { LoadingPage } from '@/components/Loading';

interface Profile {
  id: string;
  displayName: string;
  age: number;
  city: string;
  state: string;
  bio: string;
  photoUrl: string | null;
  stockExperience: string;
  hasChildren: boolean;
  user: {
    id: string;
  };
}

export default function FeedPage() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [animating, setAnimating] = useState<'like' | 'dislike' | null>(null);

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    try {
      const response = await fetch('/api/feed');
      const data = await response.json();
      setProfiles(data.profiles || []);
    } catch (error) {
      console.error('Error loading profiles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (isLike: boolean) => {
    if (animating || !currentProfile) return;

    setAnimating(isLike ? 'like' : 'dislike');

    try {
      const response = await fetch('/api/decisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toUserId: currentProfile.user.id,
          isLike,
        }),
      });

      const data = await response.json();

      // Show match notification if there's a match
      if (data.match) {
        alert('🎉 ¡Es un Match! Ahora pueden chatear.');
      }

      // Wait for animation
      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
        setExpanded(false);
        setAnimating(null);
      }, 500);
    } catch (error) {
      console.error('Error processing decision:', error);
      setAnimating(null);
    }
  };

  if (loading) return <LoadingPage />;

  const currentProfile = profiles[currentIndex];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-gray-900">TinderMVP</h1>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/matches">
                <Button variant="outline" size="sm">
                  💬 Matches
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="outline" size="sm">
                  👤 Perfil
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Feed */}
      <div className="container mx-auto px-4 py-8">
        {!currentProfile ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">😢</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              No hay más perfiles
            </h2>
            <p className="text-gray-600 mb-6">
              Vuelve más tarde para ver nuevos perfiles
            </p>
            <Button onClick={loadProfiles}>Recargar</Button>
          </div>
        ) : (
          <div className="max-w-sm mx-auto">
            <div
              className={`bg-white rounded-2xl shadow-xl overflow-hidden transition-all ${
                animating === 'like' ? 'animate-swipe-right' : ''
              } ${animating === 'dislike' ? 'animate-swipe-left' : ''}`}
            >
              {/* Photo */}
              <div
                className="relative aspect-[3/4] bg-gradient-to-br from-primary-light to-primary cursor-pointer"
                onClick={() => setExpanded(!expanded)}
              >
                {currentProfile.photoUrl ? (
                  <img
                    src={currentProfile.photoUrl}
                    alt={currentProfile.displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white text-6xl">
                    👤
                  </div>
                )}
                
                {/* Quick info overlay */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6 text-white">
                  <h2 className="text-3xl font-bold mb-1">
                    {currentProfile.displayName}, {currentProfile.age}
                  </h2>
                  <p className="text-lg opacity-90">
                    {currentProfile.city}, {currentProfile.state}
                  </p>
                </div>

                {/* Expand indicator */}
                <div className="absolute top-4 right-4 bg-white/30 backdrop-blur-sm rounded-full p-2">
                  <svg
                    className={`w-6 h-6 text-white transition-transform ${
                      expanded ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>

              {/* Expanded details */}
              {expanded && (
                <div className="p-6 space-y-4 animate-slide-in">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 mb-1">
                      Sobre mí
                    </h3>
                    <p className="text-gray-900">{currentProfile.bio}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-500 mb-1">
                        Experiencia en bolsa
                      </h3>
                      <p className="text-gray-900">
                        {currentProfile.stockExperience === 'BEGINNER' && 'Principiante'}
                        {currentProfile.stockExperience === 'INTERMEDIATE' && 'Intermedio'}
                        {currentProfile.stockExperience === 'ADVANCED' && 'Avanzado'}
                        {currentProfile.stockExperience === 'EXPERT' && 'Experto'}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-500 mb-1">
                        Hijos
                      </h3>
                      <p className="text-gray-900">
                        {currentProfile.hasChildren ? 'Sí' : 'No'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="p-6 flex justify-center gap-6">
                <button
                  onClick={() => handleDecision(false)}
                  disabled={!!animating}
                  className="w-16 h-16 rounded-full bg-white border-2 border-red-500 text-red-500 hover:bg-red-50 active:scale-90 transition-all disabled:opacity-50 flex items-center justify-center text-2xl shadow-lg"
                >
                  ✕
                </button>
                <button
                  onClick={() => handleDecision(true)}
                  disabled={!!animating}
                  className="w-16 h-16 rounded-full bg-primary text-white hover:bg-primary-dark active:scale-90 transition-all disabled:opacity-50 flex items-center justify-center text-2xl shadow-lg"
                >
                  ♥
                </button>
              </div>
            </div>

            {/* Profile counter */}
            <p className="text-center mt-4 text-gray-600">
              {currentIndex + 1} de {profiles.length}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
