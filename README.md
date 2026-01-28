# 🏋️ Núcleo Activo Gym - Sistema de Gestión / Gym Management System

This platform allows administrators to create and manage dynamic workout schedules while providing a seamless booking experience for users.

Sistema completo de gestión de clases y reservas para gimnasio boutique con frontend en React y backend en NestJS + PostgreSQL.

## 📁 Estructura del Proyecto

```
núcleo-activo-gym/
├── backend/              # API NestJS + PostgreSQL + Prisma
├── src/                  # Frontend React + TypeScript
├── docker-compose.yml    # Configuración Docker
├── SPEC_NUCLEO_ACTIVO.md # Especificación técnica completa
├── QUICK_START.md        # Guía de inicio rápido
└── setup.ps1            # Script de setup automático (Windows)
```

## 🚀 Inicio Rápido

### Opción 1: Setup Automático (Windows)

```powershell
.\setup.ps1
```

### Opción 2: Setup Manual

Ver instrucciones detalladas en [QUICK_START.md](QUICK_START.md)

## 🎯 Características

### Frontend (React + TypeScript)
- ✅ Landing page con diseño premium dark mode
- ✅ Catálogo de clases con filtros
- ✅ Sistema de reservas con pagos parciales
- ✅ Dashboard de usuario
- ✅ Panel de administración
- ✅ Reprogramación de clases

### Backend (NestJS + PostgreSQL)
- ✅ API RESTful completa
- ✅ Autenticación JWT
- ✅ Control de roles (Admin/Cliente)
- ✅ Gestión de capacidad en tiempo real
- ✅ Sistema de pagos parciales (depósitos)
- ✅ Validación de 12 horas para cancelaciones
- ✅ Transacciones atómicas con Prisma
- ✅ Estadísticas y KPIs

## 🛠️ Stack Tecnológico

**Frontend:**
- React 19
- TypeScript
- Vite
- Vanilla CSS
- Lucide Icons
- Recharts

**Backend:**
- NestJS
- PostgreSQL 15
- Prisma ORM
- JWT + Passport
- class-validator
- Docker

## 📚 Documentación

- **Especificación Completa:** [SPEC_NUCLEO_ACTIVO.md](SPEC_NUCLEO_ACTIVO.md)
- **Backend API:** [backend/README.md](backend/README.md)
- **Inicio Rápido:** [QUICK_START.md](QUICK_START.md)

## 🔑 Credenciales de Prueba

**Administrador:**
- Email: `admin@nucleoactivo.cl`
- Password: `admin1234`

**Cliente:**
- Email: `pedro.sanchez@gmail.com`
- Password: `password123`

## 🌐 URLs Locales

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001/api
- **Prisma Studio:** http://localhost:5555 (ejecutar `npm run prisma:studio`)

## 📋 Endpoints Principales

```
POST   /api/auth/register          # Registrar usuario
POST   /api/auth/login             # Login
GET    /api/classes                # Listar clases
POST   /api/reservations           # Crear reserva
GET    /api/reservations/my-reservations  # Mis reservas
PATCH  /api/reservations/:id/reschedule   # Reprogramar
```

Ver documentación completa en [backend/README.md](backend/README.md)

## 🐳 Docker

```bash
# Iniciar solo PostgreSQL
docker-compose up -d postgres

# Iniciar todo (PostgreSQL + Backend)
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener servicios
docker-compose down
```

## 🧪 Testing

```bash
# Backend
cd backend
npm run test
npm run test:e2e

# Frontend
npm run test
```

## 🚢 Deployment

### Backend
- **Recomendado:** Railway, Render, o Fly.io
- **Base de datos:** Supabase, Railway PostgreSQL

### Frontend
- **Recomendado:** Vercel, Netlify

Ver guía de deployment en [SPEC_NUCLEO_ACTIVO.md](SPEC_NUCLEO_ACTIVO.md)

## 🤝 Contribuir

1. Fork el proyecto
2. Crea tu feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la branch (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

MIT

---

**Desarrollado para Núcleo Activo Gym** 🏋️‍♂️
