'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/Button';
import { LoadingSpinner } from '@/components/Loading';

type Step = 1 | 2 | 3;

interface PersonalData {
  displayName: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  city: string;
  state: string;
  hasChildren: boolean;
  stockExperience: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
  bio: string;
}

interface PreferencesData {
  interest: 'MEN' | 'WOMEN' | 'EVERYONE';
  intention: 'SERIOUS' | 'CASUAL' | 'FRIENDS';
  minAge: number;
  maxAge: number;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [personalData, setPersonalData] = useState<PersonalData>({
    displayName: '',
    dateOfBirth: '',
    gender: 'OTHER',
    city: '',
    state: '',
    hasChildren: false,
    stockExperience: 'BEGINNER',
    bio: '',
  });
  
  const [preferences, setPreferences] = useState<PreferencesData>({
    interest: 'EVERYONE',
    intention: 'CASUAL',
    minAge: 18,
    maxAge: 99,
  });
  
  const [photoData, setPhotoData] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [videoRef, setVideoRef] = useState<HTMLVideoElement | null>(null);

  const isStep1Valid = () => {
    return (
      personalData.displayName.trim() !== '' &&
      personalData.dateOfBirth !== '' &&
      personalData.city.trim() !== '' &&
      personalData.state.trim() !== '' &&
      personalData.bio.trim().length >= 20
    );
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef) {
        videoRef.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err) {
      setError('No se pudo acceder a la cámara. Verifica los permisos.');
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
      setPhotoData(base64);
      
      // Stop camera
      const stream = videoRef.srcObject as MediaStream;
      stream?.getTracks().forEach(track => track.stop());
      setCameraActive(false);
    }
  };

  const retakePhoto = () => {
    setPhotoData('');
    startCamera();
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Save personal data and preferences
      const response = await fetch('/api/profile/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personalData,
          preferences,
          photoData,
        }),
      });
      
      if (!response.ok) {
        throw new Error('Error al guardar el perfil');
      }
      
      router.push('/feed');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light to-white py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Paso {step} de 3
            </span>
            <span className="text-sm text-gray-600">{Math.round((step / 3) * 100)}%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          {/* Step 1: Personal Data */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Cuéntanos sobre ti
              </h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre para mostrar
                </label>
                <input
                  type="text"
                  value={personalData.displayName}
                  onChange={(e) =>
                    setPersonalData({ ...personalData, displayName: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="¿Cómo te llamas?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha de nacimiento
                </label>
                <input
                  type="date"
                  value={personalData.dateOfBirth}
                  onChange={(e) =>
                    setPersonalData({ ...personalData, dateOfBirth: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Género
                </label>
                <select
                  value={personalData.gender}
                  onChange={(e) =>
                    setPersonalData({
                      ...personalData,
                      gender: e.target.value as any,
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="MALE">Hombre</option>
                  <option value="FEMALE">Mujer</option>
                  <option value="OTHER">Otro</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ciudad
                  </label>
                  <input
                    type="text"
                    value={personalData.city}
                    onChange={(e) =>
                      setPersonalData({ ...personalData, city: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Tu ciudad"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estado/Provincia
                  </label>
                  <input
                    type="text"
                    value={personalData.state}
                    onChange={(e) =>
                      setPersonalData({ ...personalData, state: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Tu estado"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={personalData.hasChildren}
                    onChange={(e) =>
                      setPersonalData({ ...personalData, hasChildren: e.target.checked })
                    }
                    className="w-5 h-5 text-primary rounded focus:ring-2 focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Tengo hijos
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Experiencia en bolsa
                </label>
                <select
                  value={personalData.stockExperience}
                  onChange={(e) =>
                    setPersonalData({
                      ...personalData,
                      stockExperience: e.target.value as any,
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="BEGINNER">Principiante</option>
                  <option value="INTERMEDIATE">Intermedio</option>
                  <option value="ADVANCED">Avanzado</option>
                  <option value="EXPERT">Experto</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Biografía (mínimo 20 caracteres)
                </label>
                <textarea
                  value={personalData.bio}
                  onChange={(e) =>
                    setPersonalData({ ...personalData, bio: e.target.value })
                  }
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Cuéntanos un poco sobre ti y tus intereses..."
                />
                <p className="mt-1 text-sm text-gray-500">
                  {personalData.bio.length}/20 caracteres
                </p>
              </div>

              <Button
                onClick={() => setStep(2)}
                disabled={!isStep1Valid()}
                className="w-full"
                size="lg"
              >
                Continuar
              </Button>
            </div>
          )}

          {/* Step 2: Preferences */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Tus preferencias
              </h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Interesado en
                </label>
                <select
                  value={preferences.interest}
                  onChange={(e) =>
                    setPreferences({ ...preferences, interest: e.target.value as any })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="MEN">Hombres</option>
                  <option value="WOMEN">Mujeres</option>
                  <option value="EVERYONE">Todos</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Buscando
                </label>
                <select
                  value={preferences.intention}
                  onChange={(e) =>
                    setPreferences({ ...preferences, intention: e.target.value as any })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="SERIOUS">Relación seria</option>
                  <option value="CASUAL">Conocer gente</option>
                  <option value="FRIENDS">Amistad</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Rango de edad: {preferences.minAge} - {preferences.maxAge}
                </label>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-gray-600">Edad mínima</label>
                    <input
                      type="range"
                      min="18"
                      max="99"
                      value={preferences.minAge}
                      onChange={(e) =>
                        setPreferences({
                          ...preferences,
                          minAge: parseInt(e.target.value),
                        })
                      }
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Edad máxima</label>
                    <input
                      type="range"
                      min="18"
                      max="99"
                      value={preferences.maxAge}
                      onChange={(e) =>
                        setPreferences({
                          ...preferences,
                          maxAge: parseInt(e.target.value),
                        })
                      }
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={() => setStep(1)}
                  variant="outline"
                  className="flex-1"
                  size="lg"
                >
                  Atrás
                </Button>
                <Button onClick={() => setStep(3)} className="flex-1" size="lg">
                  Continuar
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Selfie */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Tu foto de perfil
              </h2>
              
              <p className="text-gray-600">
                Toma una selfie para completar tu perfil. Esta será tu foto principal.
              </p>

              <div className="aspect-[3/4] bg-gray-100 rounded-xl overflow-hidden relative">
                {!photoData && !cameraActive && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Button onClick={startCamera} size="lg">
                      Activar cámara
                    </Button>
                  </div>
                )}
                
                {cameraActive && (
                  <>
                    <video
                      ref={setVideoRef}
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-6 left-0 right-0 flex justify-center">
                      <Button onClick={capturePhoto} size="lg">
                        📸 Capturar
                      </Button>
                    </div>
                  </>
                )}
                
                {photoData && (
                  <>
                    <img
                      src={photoData}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-6 left-0 right-0 flex justify-center">
                      <Button onClick={retakePhoto} variant="secondary">
                        🔄 Tomar otra
                      </Button>
                    </div>
                  </>
                )}
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <div className="flex gap-4">
                <Button
                  onClick={() => setStep(2)}
                  variant="outline"
                  className="flex-1"
                  size="lg"
                  disabled={loading}
                >
                  Atrás
                </Button>
                <Button
                  onClick={handleSubmit}
                  className="flex-1"
                  size="lg"
                  disabled={!photoData || loading}
                >
                  {loading ? <LoadingSpinner size="sm" /> : 'Completar'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
