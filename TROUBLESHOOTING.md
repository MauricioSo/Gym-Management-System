# 🔧 Solución de Problemas - Núcleo Activo Backend

## ❌ Problemas Encontrados

### 1. Docker no está corriendo
**Error:** `failed to connect to the docker API`

**Solución:**
1. Abre Docker Desktop
2. Espera a que inicie completamente (verás el ícono de Docker en verde en la bandeja del sistema)
3. Verifica que esté corriendo con: `docker ps`

### 2. Error de nest-cli.json
**Error:** `Cannot find module 'custom-webpack.config.js'`

**Solución:** ✅ **YA CORREGIDO**
- Se eliminó la referencia al archivo webpack inexistente

---

## 🚀 Pasos para Iniciar el Backend

### Paso 1: Iniciar Docker Desktop
```powershell
# Abre Docker Desktop manualmente desde el menú de inicio
# O ejecuta:
start "C:\Program Files\Docker\Docker\Docker Desktop.exe"
```

**Espera 30-60 segundos** hasta que Docker esté completamente iniciado.

### Paso 2: Verificar que Docker está corriendo
```powershell
docker ps
```

Deberías ver una tabla vacía o con contenedores corriendo. Si ves un error, Docker no está listo aún.

### Paso 3: Iniciar PostgreSQL
```powershell
# Desde el directorio raíz del proyecto
cd C:\Users\usuario\Downloads\núcleo-activo-gym
docker-compose up -d postgres
```

### Paso 4: Verificar que PostgreSQL está corriendo
```powershell
docker ps
```

Deberías ver un contenedor llamado `nucleo-activo-db` corriendo.

### Paso 5: Ejecutar migraciones de Prisma
```powershell
cd backend
npx prisma migrate dev --name init
```

### Paso 6: Poblar la base de datos
```powershell
npm run prisma:seed
```

### Paso 7: Iniciar el servidor
```powershell
npm run start:dev
```

---

## 🆘 Si Docker Desktop no está instalado

### Opción 1: Instalar Docker Desktop
1. Descarga desde: https://www.docker.com/products/docker-desktop
2. Instala y reinicia tu computadora
3. Abre Docker Desktop
4. Sigue los pasos anteriores

### Opción 2: Usar PostgreSQL local (sin Docker)

Si prefieres no usar Docker, puedes instalar PostgreSQL localmente:

1. **Descargar PostgreSQL:**
   - Visita: https://www.postgresql.org/download/windows/
   - Descarga el instalador
   - Instala con las opciones por defecto
   - **Recuerda la contraseña** que configures para el usuario `postgres`

2. **Crear la base de datos:**
   ```sql
   -- Abre pgAdmin o psql
   CREATE DATABASE nucleo_activo;
   CREATE USER admin WITH PASSWORD 'password123';
   GRANT ALL PRIVILEGES ON DATABASE nucleo_activo TO admin;
   ```

3. **Actualizar el archivo .env:**
   ```env
   DATABASE_URL="postgresql://admin:password123@localhost:5432/nucleo_activo"
   ```

4. **Continuar con los pasos 5-7** de arriba

---

## ✅ Verificación Rápida

Ejecuta estos comandos para verificar que todo está bien:

```powershell
# 1. Docker está corriendo
docker --version

# 2. PostgreSQL está corriendo
docker ps | findstr postgres

# 3. Backend puede conectarse
cd backend
npx prisma studio
# Esto debería abrir http://localhost:5555 en tu navegador
```

---

## 🎯 Resumen de Comandos

```powershell
# Desde el directorio raíz
cd C:\Users\usuario\Downloads\núcleo-activo-gym

# Iniciar PostgreSQL
docker-compose up -d postgres

# Ir al backend
cd backend

# Ejecutar migraciones
npx prisma migrate dev --name init

# Poblar datos
npm run prisma:seed

# Iniciar servidor
npm run start:dev
```

---

## 📞 Estado Actual

- ✅ **nest-cli.json:** Corregido
- ⏳ **Docker:** Necesita iniciarse
- ⏳ **PostgreSQL:** Esperando Docker
- ⏳ **Migraciones:** Esperando PostgreSQL
- ⏳ **Backend:** Esperando migraciones

**Próximo paso:** Inicia Docker Desktop y ejecuta los comandos de arriba.
