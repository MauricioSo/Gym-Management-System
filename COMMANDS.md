# 🛠️ Comandos Útiles - Núcleo Activo Gym

## 🐳 Docker

```bash
# Iniciar solo PostgreSQL
docker-compose up -d postgres

# Iniciar todo (PostgreSQL + Backend)
docker-compose up -d

# Ver logs en tiempo real
docker-compose logs -f

# Ver logs solo de PostgreSQL
docker-compose logs -f postgres

# Detener servicios
docker-compose down

# Detener y eliminar volúmenes (⚠️ BORRA DATOS)
docker-compose down -v

# Reiniciar servicios
docker-compose restart

# Ver estado de contenedores
docker ps
```

## 🗄️ Prisma (Base de Datos)

```bash
cd backend

# Generar cliente de Prisma
npx prisma generate

# Crear migración
npx prisma migrate dev --name nombre_de_migracion

# Aplicar migraciones en producción
npx prisma migrate deploy

# Resetear base de datos (⚠️ BORRA DATOS)
npx prisma migrate reset

# Poblar base de datos con datos de prueba
npm run prisma:seed

# Abrir Prisma Studio (GUI para ver/editar datos)
npm run prisma:studio

# Formatear schema.prisma
npx prisma format

# Ver estado de migraciones
npx prisma migrate status
```

## 🚀 Backend (NestJS)

```bash
cd backend

# Instalar dependencias
npm install

# Desarrollo (con hot-reload)
npm run start:dev

# Producción
npm run build
npm run start:prod

# Debug mode
npm run start:debug

# Ver logs
npm run start:dev 2>&1 | tee backend.log
```

## 🧪 Testing

```bash
cd backend

# Unit tests
npm run test

# Watch mode
npm run test:watch

# Coverage
npm run test:cov

# E2E tests
npm run test:e2e
```

## 🎨 Frontend (React)

```bash
# Desde el directorio raíz

# Instalar dependencias
npm install

# Desarrollo
npm run dev

# Build para producción
npm run build

# Preview de producción
npm run preview
```

## 🔍 Debugging

```bash
# Ver si PostgreSQL está corriendo
docker ps | grep postgres

# Conectarse a PostgreSQL directamente
docker exec -it nucleo-activo-db psql -U admin -d nucleo_activo

# Ver tablas en PostgreSQL
docker exec -it nucleo-activo-db psql -U admin -d nucleo_activo -c "\dt"

# Ver usuarios en la base de datos
docker exec -it nucleo-activo-db psql -U admin -d nucleo_activo -c "SELECT id, email, name, role FROM users;"

# Ver clases
docker exec -it nucleo-activo-db psql -U admin -d nucleo_activo -c "SELECT id, name, date, time, capacity, occupied FROM classes;"
```

## 🧹 Limpieza

```bash
# Limpiar node_modules
rm -rf backend/node_modules
rm -rf node_modules

# Limpiar builds
rm -rf backend/dist
rm -rf dist

# Limpiar cache de npm
npm cache clean --force

# Reinstalar todo
npm install
cd backend && npm install
```

## 📦 Instalación desde Cero

```bash
# 1. Clonar/descargar proyecto
cd núcleo-activo-gym

# 2. Instalar frontend
npm install

# 3. Instalar backend
cd backend
npm install

# 4. Iniciar PostgreSQL
cd ..
docker-compose up -d postgres

# 5. Configurar base de datos
cd backend
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed

# 6. Iniciar backend (en una terminal)
npm run start:dev

# 7. Iniciar frontend (en otra terminal)
cd ..
npm run dev
```

## 🔐 Testing de API con cURL

```bash
# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@nucleoactivo.cl","password":"admin1234"}'

# Guardar token
TOKEN="tu_token_aqui"

# Listar clases (público)
curl http://localhost:3001/api/classes

# Crear reserva (autenticado)
curl -X POST http://localhost:3001/api/reservations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"classId":1,"amountPaid":8000}'

# Ver mis reservas
curl http://localhost:3001/api/reservations/my-reservations \
  -H "Authorization: Bearer $TOKEN"

# Estadísticas (admin)
curl http://localhost:3001/api/reservations/statistics \
  -H "Authorization: Bearer $TOKEN"
```

## 🚢 Deployment

```bash
# Build backend
cd backend
npm run build

# Build frontend
cd ..
npm run build

# Variables de entorno para producción
# Backend: DATABASE_URL, JWT_SECRET
# Frontend: VITE_API_URL
```

## 🆘 Solución de Problemas

```bash
# Puerto 5432 ocupado
# Opción 1: Detener PostgreSQL local
sudo service postgresql stop  # Linux
brew services stop postgresql  # Mac

# Opción 2: Cambiar puerto en docker-compose.yml
# ports: "5433:5432"

# Puerto 3001 ocupado
# Cambiar PORT en backend/.env

# Error "Cannot find module"
cd backend
rm -rf node_modules package-lock.json
npm install

# Error de Prisma
cd backend
npx prisma generate
npx prisma migrate reset
npm run prisma:seed
```

## 📊 Monitoreo

```bash
# Ver uso de recursos de Docker
docker stats

# Ver logs del backend en tiempo real
cd backend
npm run start:dev | grep -i error

# Ver conexiones a PostgreSQL
docker exec -it nucleo-activo-db psql -U admin -d nucleo_activo -c "SELECT * FROM pg_stat_activity;"
```
