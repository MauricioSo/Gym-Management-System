# Núcleo Activo Gym - Backend API

Backend API para el sistema de gestión de clases y reservas de Núcleo Activo Gym.

## 🚀 Stack Tecnológico

- **Framework:** NestJS
- **Base de Datos:** PostgreSQL
- **ORM:** Prisma
- **Autenticación:** JWT + Passport
- **Validación:** class-validator
- **Containerización:** Docker

## 📋 Requisitos Previos

- Node.js 18+ 
- Docker y Docker Compose
- npm o yarn

## 🛠️ Instalación y Configuración

### 1. Instalar Dependencias

```bash
cd backend
npm install
```

### 2. Configurar Variables de Entorno

El archivo `.env` ya está creado con valores por defecto. Puedes modificarlo según tus necesidades:

```env
DATABASE_URL="postgresql://admin:password123@localhost:5432/nucleo_activo"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRATION="7d"
PORT=3001
```

### 3. Iniciar la Base de Datos con Docker

Desde el directorio raíz del proyecto (donde está `docker-compose.yml`):

```bash
cd ..
docker-compose up -d postgres
```

Esto iniciará PostgreSQL en el puerto 5432.

### 4. Ejecutar Migraciones de Prisma

Vuelve al directorio backend:

```bash
cd backend
npx prisma migrate dev --name init
```

### 5. Generar el Cliente de Prisma

```bash
npx prisma generate
```

### 6. Poblar la Base de Datos (Seed)

```bash
npm run prisma:seed
```

Esto creará:
- 1 usuario admin: `admin@nucleoactivo.cl` / `admin1234`
- 3 usuarios clientes: `pedro.sanchez@gmail.com` / `password123`
- 5 clases de ejemplo
- 4 reservas de ejemplo

### 7. Iniciar el Servidor de Desarrollo

```bash
npm run start:dev
```

El servidor estará disponible en: `http://localhost:3001/api`

## 🐳 Uso con Docker (Completo)

Para ejecutar tanto la base de datos como el backend en Docker:

```bash
# Desde el directorio raíz
docker-compose up -d
```

Esto iniciará:
- PostgreSQL en `localhost:5432`
- Backend API en `localhost:3001`

## 📚 Endpoints Principales

### Autenticación

- `POST /api/auth/register` - Registrar nuevo usuario
- `POST /api/auth/login` - Iniciar sesión

### Clases

- `GET /api/classes` - Listar todas las clases (público)
- `GET /api/classes/:id` - Ver detalle de clase
- `POST /api/classes` - Crear clase (admin)
- `PATCH /api/classes/:id` - Actualizar clase (admin)
- `DELETE /api/classes/:id` - Eliminar clase (admin)

### Reservas

- `POST /api/reservations` - Crear reserva (autenticado)
- `GET /api/reservations/my-reservations` - Mis reservas (autenticado)
- `GET /api/reservations` - Todas las reservas (admin)
- `GET /api/reservations/statistics` - Estadísticas (admin)
- `PATCH /api/reservations/:id/reschedule` - Reprogramar reserva
- `PATCH /api/reservations/:id/payment` - Actualizar pago (admin)
- `DELETE /api/reservations/:id` - Cancelar reserva

### Usuarios

- `GET /api/users` - Listar usuarios (admin)
- `GET /api/users/:id` - Ver usuario
- `PATCH /api/users/:id` - Actualizar usuario

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 🗄️ Comandos Útiles de Prisma

```bash
# Ver base de datos en interfaz gráfica
npm run prisma:studio

# Crear nueva migración
npx prisma migrate dev --name nombre_migracion

# Resetear base de datos
npx prisma migrate reset

# Formatear schema
npx prisma format
```

## 🔐 Credenciales de Prueba

**Admin:**
- Email: `admin@nucleoactivo.cl`
- Password: `admin1234`

**Cliente:**
- Email: `pedro.sanchez@gmail.com`
- Password: `password123`

## 📁 Estructura del Proyecto

```
backend/
├── prisma/
│   ├── schema.prisma      # Definición del modelo de datos
│   └── seed.ts            # Datos de prueba
├── src/
│   ├── modules/
│   │   ├── auth/          # Autenticación JWT
│   │   ├── users/         # Gestión de usuarios
│   │   ├── classes/       # Gestión de clases
│   │   └── reservations/  # Gestión de reservas
│   ├── prisma/            # Servicio de Prisma
│   ├── app.module.ts      # Módulo principal
│   └── main.ts            # Punto de entrada
├── .env                   # Variables de entorno
├── docker-compose.yml     # Configuración Docker
└── package.json
```

## 🚢 Deployment

### Preparar para Producción

1. Cambiar `JWT_SECRET` a un valor seguro
2. Actualizar `DATABASE_URL` con credenciales de producción
3. Configurar `FRONTEND_URL` con el dominio del frontend

### Build

```bash
npm run build
npm run start:prod
```

## 📝 Notas Importantes

- **Validación de 12 horas:** No se puede reprogramar o cancelar una clase con menos de 12 horas de anticipación.
- **Depósito mínimo:** Cada clase tiene un `minDeposit` que debe pagarse al reservar.
- **Transacciones:** Todas las operaciones críticas (crear/reprogramar/cancelar reservas) usan transacciones de Prisma para garantizar consistencia.
- **Control de capacidad:** El sistema valida automáticamente que no se sobrepase la capacidad de cada clase.

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

MIT
