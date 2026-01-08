# TinderMVP - Dating App MVP

Un MVP funcional de una aplicación de citas estilo Tinder con autenticación Google, matching bidireccional, y chat en tiempo real.

## 🚀 Stack Tecnológico

- **Frontend/Backend**: Next.js 14+ (App Router) + TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: NextAuth v5 (Google OAuth)
- **Realtime**: Pusher
- **Storage**: Local filesystem (`/public/uploads`)

## ✨ Características

### Autenticación
- Login obligatorio con Google OAuth
- Middleware para proteger rutas
- Redirección automática a onboarding si perfil incompleto

### Onboarding (3 pasos)
1. **Datos personales**: nombre, edad, género, ciudad, estado, hijos, experiencia en bolsa, biografía
2. **Preferencias**: interés (hombres/mujeres/todos), intención (seria/casual/amistad), rango de edad
3. **Selfie**: captura obligatoria desde webcam (no permite subir desde galería)

### Feed de Perfiles
- Muestra perfiles compatibles según preferencias
- Matching bidireccional (interés + intención)
- Excluye perfiles ya decididos, usuarios desactivados, y perfil propio
- Cards con vista compacta y expandida
- Animaciones de swipe al dar Like/Dislike
- Notificación instantánea de match

### Matches
- Lista de todos los matches
- Badge con contador de mensajes no leídos
- Vista previa del último mensaje
- Acceso directo al chat

### Chat 1:1
- Mensajes en tiempo real con Pusher
- Solo texto (sin imágenes/audio/video)
- Timestamps y agrupación por fecha
- Read receipts (marcado como leído)
- Interfaz tipo WhatsApp

### Perfil
- Ver y editar datos personales
- Actualizar preferencias de matching
- Recapturar selfie desde webcam
- Desactivar cuenta (soft delete)
  - Usuario desactivado no aparece en feed
  - No puede enviar/recibir mensajes

## 📋 Pre-requisitos

- Node.js 18+
- PostgreSQL 14+
- Cuenta de Google Cloud (OAuth)
- Cuenta de Pusher

## 🔧 Instalación

### 1. Clonar el repositorio

```bash
git clone <repo-url>
cd tinder
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Copia el archivo `.env.example` a `.env`:

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales:

```env
# Database
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/tinder_mvp?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="<genera-con: openssl rand -base64 32>"

# Google OAuth
GOOGLE_CLIENT_ID="<tu-google-client-id>"
GOOGLE_CLIENT_SECRET="<tu-google-client-secret>"

# Pusher
NEXT_PUBLIC_PUSHER_APP_KEY="<tu-pusher-app-key>"
NEXT_PUBLIC_PUSHER_CLUSTER="<tu-pusher-cluster>"
PUSHER_APP_ID="<tu-pusher-app-id>"
PUSHER_SECRET="<tu-pusher-secret>"
```

### 4. Configurar Google OAuth

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto
3. Habilita "Google+ API"
4. Ve a "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Tipo: Web application
6. Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
7. Copia Client ID y Client Secret a `.env`

### 5. Configurar Pusher

1. Ve a [Pusher Dashboard](https://dashboard.pusher.com/)
2. Crea una nueva app (elige el plan gratuito)
3. Ve a "App Keys" y copia:
   - `app_id` → `PUSHER_APP_ID`
   - `key` → `NEXT_PUBLIC_PUSHER_APP_KEY`
   - `secret` → `PUSHER_SECRET`
   - `cluster` → `NEXT_PUBLIC_PUSHER_CLUSTER`

### 6. Configurar base de datos PostgreSQL

**Opción A: Docker (recomendado)**

```bash
docker run --name tinder-postgres \
  -e POSTGRES_USER=tinder \
  -e POSTGRES_PASSWORD=secret \
  -e POSTGRES_DB=tinder_mvp \
  -p 5432:5432 \
  -d postgres:14
```

**Opción B: PostgreSQL local**

Instala PostgreSQL y crea la base de datos:

```sql
CREATE DATABASE tinder_mvp;
```

### 7. Ejecutar migraciones de Prisma

```bash
npx prisma migrate dev --name init
```

Esto creará todas las tablas en la base de datos.

### 8. (Opcional) Generar datos de prueba

Puedes crear usuarios de prueba manualmente o usar Prisma Studio:

```bash
npx prisma studio
```

Se abrirá una interfaz web en `http://localhost:5555` donde puedes crear datos.

### 9. Crear directorio de uploads

```bash
mkdir -p public/uploads
```

## 🏃 Ejecutar el proyecto

### Modo desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

### Build para producción

```bash
npm run build
npm start
```

## 📁 Estructura del Proyecto

```
tinder/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/    # NextAuth handlers
│   │   ├── profile/               # CRUD perfil
│   │   ├── feed/                  # Obtener perfiles compatibles
│   │   ├── decisions/             # Like/Dislike
│   │   ├── matches/               # Lista de matches
│   │   ├── messages/              # Chat endpoints
│   │   └── pusher-auth/           # Auth Pusher channels
│   ├── chat/[matchId]/            # Chat 1:1
│   ├── feed/                      # Feed principal
│   ├── matches/                   # Lista de matches
│   ├── onboarding/                # Wizard onboarding
│   ├── profile/                   # Ver/editar perfil
│   ├── page.tsx                   # Landing con blur
│   ├── layout.tsx                 # Layout principal
│   └── globals.css                # Estilos globales
├── components/
│   ├── Button.tsx                 # Botón reutilizable
│   ├── Modal.tsx                  # Modal reutilizable
│   ├── Loading.tsx                # Loading states
│   └── LoginModal.tsx             # Modal de login
├── lib/
│   ├── prisma.ts                  # Prisma client
│   └── utils.ts                   # Utilidades
├── prisma/
│   └── schema.prisma              # Schema de DB
├── auth.ts                        # Configuración NextAuth
├── middleware.ts                  # Auth guards
└── types/
    └── next-auth.d.ts             # Types NextAuth
```

## 🗄️ Modelo de Datos

### User
- id, email, emailVerified, image, isActive
- Relaciones: Account, Session, Profile, Preferences, Decisions, Matches, Messages

### Profile
- displayName, dateOfBirth, age, gender, city, state, hasChildren, stockExperience, bio, photoUrl, profileComplete

### Preferences
- interest (MEN/WOMEN/EVERYONE)
- intention (SERIOUS/CASUAL/FRIENDS)
- minAge, maxAge

### Decision
- fromUserId, toUserId, isLike
- Único por par (fromUserId, toUserId)

### Match
- user1Id, user2Id (ordenados)
- Único por par
- 1:1 con Conversation

### Conversation
- matchId
- 1:N con Messages

### Message
- conversationId, senderId, content, createdAt
- N:N con ReadReceipt

### ReadReceipt
- messageId, userId, readAt

## 🔌 API Endpoints

### Autenticación
- `GET/POST /api/auth/[...nextauth]` - NextAuth handlers

### Perfil
- `GET /api/profile` - Obtener perfil y preferencias
- `PUT /api/profile` - Actualizar perfil/preferencias
- `POST /api/profile/complete` - Completar onboarding
- `POST /api/profile/photo` - Actualizar foto
- `POST /api/profile/deactivate` - Desactivar cuenta

### Feed y Decisiones
- `GET /api/feed` - Obtener perfiles compatibles
- `POST /api/decisions` - Dar Like/Dislike (crea Match si es mutuo)

### Matches
- `GET /api/matches` - Obtener lista de matches con unread count

### Mensajes
- `GET /api/messages/[matchId]` - Obtener mensajes de un chat
- `POST /api/messages/[matchId]` - Enviar mensaje (trigger Pusher event)
- `POST /api/messages/read` - Marcar mensaje como leído

### Pusher
- `POST /api/pusher-auth` - Autorizar channel privado

## 🎯 Flujo de Usuario

1. **Primera visita (sin auth)**
   - Landing con perfiles blurry
   - Modal obligatorio de login con Google

2. **Después de login (perfil incompleto)**
   - Redirect automático a `/onboarding`
   - Wizard de 3 pasos
   - Al completar → redirect a `/feed`

3. **Feed**
   - Ver perfiles compatibles
   - Like/Dislike
   - Notificación de match
   - Acceso a matches y perfil

4. **Matches**
   - Ver todos los matches
   - Badges de mensajes no leídos
   - Click para abrir chat

5. **Chat**
   - Enviar/recibir mensajes en tiempo real
   - Marcado de leídos automático

6. **Perfil**
   - Editar información
   - Cambiar foto
   - Desactivar cuenta

## 🔒 Reglas de Negocio

### Matching
- Solo muestra perfiles que cumplan **ambos** criterios:
  1. Preferencias del usuario actual (interest, intention, age range)
  2. Usuario es compatible con preferencias del perfil (bidireccional)
- Excluye:
  - Perfiles ya decididos (like o dislike)
  - Usuario propio
  - Usuarios desactivados (`isActive=false`)
  - Perfiles incompletos (`profileComplete=false`)

### Likes y Matches
- Un usuario solo puede decidir una vez sobre otro (constraint DB)
- Match se crea automáticamente cuando:
  1. Usuario A da like a Usuario B
  2. Usuario B ya había dado like a Usuario A
- Match crea automáticamente una Conversation

### Chat
- Solo disponible si existe Match
- Si un usuario desactiva cuenta:
  - No aparece en feed
  - Chat existentes quedan en solo lectura (mensajes anteriores visibles pero no se pueden enviar nuevos)
- Mensajes solo texto, sin attachments

### Privacidad
- Email no se expone públicamente
- Solo displayName visible en perfiles
- Foto obligatoria desde webcam (no galería)

## 🐛 Troubleshooting

### Error de conexión a DB
```bash
# Verifica que PostgreSQL esté corriendo
docker ps  # (si usas Docker)

# Verifica la cadena de conexión en .env
DATABASE_URL="postgresql://..."
```

### Error con Prisma
```bash
# Regenera el cliente
npx prisma generate

# Si hay problemas con migraciones
npx prisma migrate reset
npx prisma migrate dev
```

### Error con NextAuth
- Verifica que `NEXTAUTH_SECRET` esté configurado
- Verifica que `NEXTAUTH_URL` sea correcto
- Verifica credenciales de Google OAuth
- Asegúrate de tener el redirect URI correcto en Google Cloud Console

### Error con Pusher
- Verifica que todas las variables `PUSHER_*` estén configuradas
- Verifica que el cluster sea correcto
- En Pusher Dashboard, revisa los logs de eventos

### La cámara no funciona
- Asegúrate de dar permisos de cámara al navegador
- Solo funciona en HTTPS (excepto localhost)
- Usa Chrome o Firefox (Safari puede tener problemas)

## 📝 Limitaciones del MVP

**NO implementado** (fuera del scope):
- Pagos y suscripciones
- Llamadas de voz/video
- Enviar imágenes en chat
- Sistema de report/block avanzado
- Geolocalización GPS (solo ciudad/estado manual)
- Algoritmos complejos de ranking/score
- Email notifications
- Push notifications móviles
- Verificación de fotos
- Múltiples fotos por perfil

## 🚀 Próximos Pasos (Post-MVP)

1. Deploy a producción (Vercel + Railway/Supabase)
2. Agregar tests (Jest + React Testing Library)
3. Implementar sistema de reportes
4. Agregar más fotos por perfil
5. Verificación de identidad
6. Notificaciones push
7. Mejoras en algoritmo de matching

## 📄 Licencia

MIT

## 👨‍💻 Desarrollo

Para contribuir o reportar issues, contacta al equipo de desarrollo.

---

**¡Disfruta construyendo tu MVP de Tinder! 🚀❤️**
