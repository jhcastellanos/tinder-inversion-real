'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { Button } from '@/components/Button';
import { LoadingPage, LoadingSpinner } from '@/components/Loading';

interface ProfileData {
  displayName: string;
  dateOfBirth: string;
  age: number;
  gender: string;
  city: string;
  state: string;
  hasChildren: boolean;
  stockExperience: string;
  bio: string;
  photoUrl: string | null;
}

interface PreferencesData {
  interest: string;
  intention: string;
  minAge: number;
  maxAge: number;
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [preferences, setPreferences] = useState<PreferencesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [videoRef, setVideoRef] = useState<HTMLVideoElement | null>(null);
  const [newPhotoData, setNewPhotoData] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await fetch('/api/profile');
      const data = await response.json();
      setProfile(data.profile);
      setPreferences(data.preferences);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef) {
        videoRef.srcObject = stream;
        setShowCamera(true);
      }
    } catch (err) {
      alert('No se pudo acceder a la cámara');
    }
  };

  const capturePhoto = () => {
    if (!videoRef) return;
    
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.videoWidth;
    canvas.height = videoRef.videoHeight;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      ctx.drawImage(videoRef, 0, 0);
      const base64 = canvas.toDataURL('image/jpeg', 0.8);
      setNewPhotoData(base64);
      
      const stream = videoRef.srcObject as MediaStream;
      stream?.getTracks().forEach(track => track.stop());
      setShowCamera(false);
    }
  };

  const savePhoto = async () => {
    if (!newPhotoData) return;
    
    setSaving(true);
    try {
      const response = await fetch('/api/profile/photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photoData: newPhotoData }),
      });
      
      if (response.ok) {
        await loadProfile();
        setNewPhotoData('');
        alert('Foto actualizada');
      }
    } catch (error) {
      alert('Error al actualizar foto');
    } finally {
      setSaving(false);
    }
  };

  const saveChanges = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, preferences }),
      });
      
      if (response.ok) {
        setEditing(false);
        alert('Perfil actualizado');
      }
    } catch (error) {
      alert('Error al actualizar perfil');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (!confirm('¿Estás seguro? Tu cuenta será desactivada y no aparecerás en el feed.')) {
      return;
    }

    try {
      const response = await fetch('/api/profile/deactivate', {
        method: 'POST',
      });
      
      if (response.ok) {
        alert('Cuenta desactivada');
        await signOut({ callbackUrl: '/' });
      }
    } catch (error) {
      alert('Error al desactivar cuenta');
    }
  };

  if (loading) return <LoadingPage />;
  if (!profile || !preferences) return <div>Error loading profile</div>;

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
              <h1 className="text-xl font-bold text-gray-900">Mi Perfil</h1>
            </div>
            <div className="flex gap-2">
              {editing ? (
                <>
                  <Button onClick={() => setEditing(false)} variant="outline" size="sm">
                    Cancelar
                  </Button>
                  <Button onClick={saveChanges} size="sm" disabled={saving}>
                    {saving ? <LoadingSpinner size="sm" /> : 'Guardar'}
                  </Button>
                </>
              ) : (
                <Button onClick={() => setEditing(true)} size="sm">
                  Editar
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Photo Section */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Foto de perfil</h2>
            
            <div className="flex flex-col items-center gap-4">
              <div className="w-48 h-48 rounded-full overflow-hidden bg-gradient-to-br from-primary-light to-primary">
                {newPhotoData ? (
                  <img src={newPhotoData} alt="Preview" className="w-full h-full object-cover" />
                ) : profile.photoUrl ? (
                  <img src={profile.photoUrl} alt={profile.displayName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white text-6xl">
                    👤
                  </div>
                )}
              </div>

              {showCamera && (
                <div className="w-full max-w-md">
                  <video ref={setVideoRef} autoPlay playsInline className="w-full rounded-xl" />
                  <Button onClick={capturePhoto} className="w-full mt-2">
                    📸 Capturar
                  </Button>
                </div>
              )}

              {!showCamera && !newPhotoData && (
                <Button onClick={startCamera} variant="outline">
                  🔄 Cambiar foto
                </Button>
              )}

              {newPhotoData && (
                <div className="flex gap-2">
                  <Button onClick={() => setNewPhotoData('')} variant="outline">
                    Cancelar
                  </Button>
                  <Button onClick={savePhoto} disabled={saving}>
                    {saving ? <LoadingSpinner size="sm" /> : 'Guardar foto'}
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Personal Info */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Información personal</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre
                </label>
                {editing ? (
                  <input
                    type="text"
                    value={profile.displayName}
                    onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                  />
                ) : (
                  <p className="text-gray-900">{profile.displayName}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Edad
                  </label>
                  <p className="text-gray-900">{profile.age} años</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Género
                  </label>
                  <p className="text-gray-900">
                    {profile.gender === 'MALE' && 'Hombre'}
                    {profile.gender === 'FEMALE' && 'Mujer'}
                    {profile.gender === 'OTHER' && 'Otro'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ciudad
                  </label>
                  {editing ? (
                    <input
                      type="text"
                      value={profile.city}
                      onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                    />
                  ) : (
                    <p className="text-gray-900">{profile.city}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estado
                  </label>
                  {editing ? (
                    <input
                      type="text"
                      value={profile.state}
                      onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                    />
                  ) : (
                    <p className="text-gray-900">{profile.state}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Biografía
                </label>
                {editing ? (
                  <textarea
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                  />
                ) : (
                  <p className="text-gray-900">{profile.bio}</p>
                )}
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Preferencias</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interesado en
                </label>
                {editing ? (
                  <select
                    value={preferences.interest}
                    onChange={(e) => setPreferences({ ...preferences, interest: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                  >
                    <option value="MEN">Hombres</option>
                    <option value="WOMEN">Mujeres</option>
                    <option value="EVERYONE">Todos</option>
                  </select>
                ) : (
                  <p className="text-gray-900">
                    {preferences.interest === 'MEN' && 'Hombres'}
                    {preferences.interest === 'WOMEN' && 'Mujeres'}
                    {preferences.interest === 'EVERYONE' && 'Todos'}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Buscando
                </label>
                {editing ? (
                  <select
                    value={preferences.intention}
                    onChange={(e) => setPreferences({ ...preferences, intention: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                  >
                    <option value="SERIOUS">Relación seria</option>
                    <option value="CASUAL">Conocer gente</option>
                    <option value="FRIENDS">Amistad</option>
                  </select>
                ) : (
                  <p className="text-gray-900">
                    {preferences.intention === 'SERIOUS' && 'Relación seria'}
                    {preferences.intention === 'CASUAL' && 'Conocer gente'}
                    {preferences.intention === 'FRIENDS' && 'Amistad'}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rango de edad: {preferences.minAge} - {preferences.maxAge}
                </label>
                {editing && (
                  <div className="space-y-2">
                    <input
                      type="range"
                      min="18"
                      max="99"
                      value={preferences.minAge}
                      onChange={(e) =>
                        setPreferences({ ...preferences, minAge: parseInt(e.target.value) })
                      }
                      className="w-full"
                    />
                    <input
                      type="range"
                      min="18"
                      max="99"
                      value={preferences.maxAge}
                      onChange={(e) =>
                        setPreferences({ ...preferences, maxAge: parseInt(e.target.value) })
                      }
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
            <Button
              onClick={() => signOut({ callbackUrl: '/' })}
              variant="outline"
              className="w-full"
            >
              Cerrar sesión
            </Button>
            
            <Button
              onClick={handleDeactivate}
              variant="danger"
              className="w-full"
            >
              Desactivar cuenta
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
