# 🏋️ Núcleo Activo Gym - Guía de Inicio Rápido

## 🚀 Inicio Rápido con Docker (Recomendado)

### Opción 1: Solo Base de Datos en Docker

```bash
# 1. Iniciar PostgreSQL
docker-compose up -d postgres

# 2. Instalar dependencias del backend
cd backend
npm install

# 3. Ejecutar migraciones
npx prisma migrate dev --name init

# 4. Generar cliente de Prisma
npx prisma generate

# 5. Poblar base de datos
npm run prisma:seed

# 6. Iniciar backend en modo desarrollo
npm run start:dev
```

El backend estará en: `http://localhost:3001/api`

### Opción 2: Todo en Docker

```bash
# Desde el directorio raíz
docker-compose up -d

# Esperar 30 segundos y luego ejecutar migraciones
cd backend
npx prisma migrate dev --name init
npm run prisma:seed
```

## 🖥️ Iniciar Frontend

```bash
# En otra terminal, desde el directorio raíz
npm install
npm run dev
```

El frontend estará en: `http://localhost:5173`

## 🔑 Credenciales de Prueba

**Admin:**
- Email: `admin@nucleoactivo.cl`
- Password: `admin1234`

**Cliente:**
- Email: `pedro.sanchez@gmail.com`
- Password: `password123`

## 📋 Verificar que Todo Funciona

1. **Base de datos:** `docker ps` (debe mostrar `nucleo-activo-db`)
2. **Backend:** Visita `http://localhost:3001/api/classes` (debe mostrar clases)
3. **Frontend:** Visita `http://localhost:5173` (debe mostrar la landing)

## 🛑 Detener Servicios

```bash
# Detener Docker
docker-compose down

# Detener backend (Ctrl+C en la terminal)
# Detener frontend (Ctrl+C en la terminal)
```

## 📚 Documentación Completa

- Backend: Ver `backend/README.md`
- Especificación: Ver `SPEC_NUCLEO_ACTIVO.md`

## 🐛 Solución de Problemas

### Error: "Port 5432 already in use"
Ya tienes PostgreSQL corriendo. Opciones:
- Detén tu PostgreSQL local
- O cambia el puerto en `docker-compose.yml`

### Error: "Cannot connect to database"
- Verifica que Docker esté corriendo: `docker ps`
- Reinicia el contenedor: `docker-compose restart postgres`

### Error en migraciones de Prisma
```bash
cd backend
npx prisma migrate reset
npx prisma migrate dev --name init
npm run prisma:seed
```
