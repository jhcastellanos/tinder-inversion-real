'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/Button';
import { LoadingPage } from '@/components/Loading';
import { formatTimestamp } from '@/lib/utils';

interface Match {
  id: string;
  otherUser: {
    id: string;
    profile: {
      displayName: string;
      photoUrl: string | null;
      age: number;
      city: string;
    };
  };
  conversation: {
    messages: Array<{
      content: string;
      createdAt: string;
    }>;
  };
  unreadCount: number;
  createdAt: string;
}

export default function MatchesPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    try {
      const response = await fetch('/api/matches');
      const data = await response.json();
      setMatches(data.matches || []);
    } catch (error) {
      console.error('Error loading matches:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingPage />;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/feed">
                <button className="p-2 hover:bg-gray-100 rounded-full">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
              </Link>
              <h1 className="text-xl font-bold text-gray-900">Matches</h1>
            </div>
            <Link href="/profile">
              <Button variant="outline" size="sm">
                👤 Perfil
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Matches List */}
      <div className="container mx-auto px-4 py-6">
        {matches.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">💔</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Aún no tienes matches
            </h2>
            <p className="text-gray-600 mb-6">
              Sigue dando likes para encontrar tu match perfecto
            </p>
            <Link href="/feed">
              <Button>Ir al Feed</Button>
            </Link>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto space-y-3">
            {matches.map((match) => {
              const lastMessage = match.conversation?.messages?.[0];
              
              return (
                <Link key={match.id} href={`/chat/${match.id}`}>
                  <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-4 flex items-center gap-4">
                    {/* Avatar */}
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full overflow-hidden bg-gradient-to-br from-primary-light to-primary flex-shrink-0">
                        {match.otherUser.profile.photoUrl ? (
                          <img
                            src={match.otherUser.profile.photoUrl}
                            alt={match.otherUser.profile.displayName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white text-2xl">
                            👤
                          </div>
                        )}
                      </div>
                      {match.unreadCount > 0 && (
                        <div className="absolute -top-1 -right-1 bg-primary text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                          {match.unreadCount}
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">
                          {match.otherUser.profile.displayName}, {match.otherUser.profile.age}
                        </h3>
                        {lastMessage && (
                          <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                            {formatTimestamp(new Date(lastMessage.createdAt))}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-1">
                        {match.otherUser.profile.city}
                      </p>
                      {lastMessage ? (
                        <p className="text-sm text-gray-500 truncate">
                          {lastMessage.content}
                        </p>
                      ) : (
                        <p className="text-sm text-primary italic">
                          ¡Di hola! 👋
                        </p>
                      )}
                    </div>

                    {/* Arrow */}
                    <svg
                      className="w-5 h-5 text-gray-400 flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
