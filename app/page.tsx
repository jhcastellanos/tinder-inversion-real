'use client';

import { LoginModal } from '@/components/LoginModal';

const DUMMY_PROFILES = [
  { name: 'María', age: 28, city: 'Madrid', bio: 'Amante del trading...' },
  { name: 'Carlos', age: 32, city: 'Barcelona', bio: 'Inversor experimentado...' },
  { name: 'Laura', age: 26, city: 'Valencia', bio: 'Aprendiendo sobre bolsa...' },
  { name: 'David', age: 35, city: 'Sevilla', bio: 'Expert en opciones...' },
  { name: 'Ana', age: 29, city: 'Bilbao', bio: 'Day trader profesional...' },
  { name: 'Jorge', age: 31, city: 'Málaga', bio: 'Buscando conexiones...' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light via-white to-secondary/20">
      <LoginModal isOpen={true} />
      
      {/* Header */}
      <header className="p-6">
        <div className="container mx-auto">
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
            <h1 className="text-2xl font-bold text-gray-900">TinderMVP</h1>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="container mx-auto px-6 py-12 text-center">
        <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Encuentra tu match perfecto
        </h2>
        <p className="text-xl text-gray-600 mb-8">
          Conecta con personas que comparten tus intereses en inversiones y trading
        </p>
      </div>

      {/* Blurred Profiles Grid */}
      <div className="container mx-auto px-6 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {DUMMY_PROFILES.map((profile, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl shadow-lg overflow-hidden blur-card"
            >
              <div className="aspect-[3/4] bg-gradient-to-br from-gray-300 to-gray-400" />
              <div className="p-6">
                <h3 className="text-2xl font-bold mb-1">
                  {profile.name}, {profile.age}
                </h3>
                <p className="text-gray-600 mb-3">{profile.city}</p>
                <p className="text-gray-700 line-clamp-2">{profile.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="py-8 text-center text-gray-600 text-sm">
        <p>© 2026 TinderMVP. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}
