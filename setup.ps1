# Núcleo Activo Gym - Setup Script para Windows
# Ejecutar con: .\setup.ps1

Write-Host "🏋️  Núcleo Activo Gym - Setup Script" -ForegroundColor Green
Write-Host "====================================" -ForegroundColor Green
Write-Host ""

# Verificar si Docker está corriendo
try {
    docker info | Out-Null
    Write-Host "✅ Docker está corriendo" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker no está corriendo. Por favor inicia Docker primero." -ForegroundColor Red
    exit 1
}

Write-Host ""

# Iniciar PostgreSQL
Write-Host "📦 Iniciando contenedor de PostgreSQL..." -ForegroundColor Cyan
docker-compose up -d postgres

Write-Host "⏳ Esperando que PostgreSQL esté listo..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Navegar a backend
Set-Location backend

# Instalar dependencias
Write-Host "📥 Instalando dependencias del backend..." -ForegroundColor Cyan
npm install

# Generar Cliente de Prisma
Write-Host "🔧 Generando Cliente de Prisma..." -ForegroundColor Cyan
npx prisma generate

# Ejecutar migraciones
Write-Host "🗄️  Ejecutando migraciones de base de datos..." -ForegroundColor Cyan
npx prisma migrate dev --name init

# Poblar base de datos
Write-Host "🌱 Poblando base de datos..." -ForegroundColor Cyan
npm run prisma:seed

Write-Host ""
Write-Host "✅ ¡Setup del backend completado!" -ForegroundColor Green
Write-Host ""
Write-Host "🚀 Para iniciar el backend, ejecuta:" -ForegroundColor Yellow
Write-Host "   cd backend" -ForegroundColor White
Write-Host "   npm run start:dev" -ForegroundColor White
Write-Host ""
Write-Host "🔑 Credenciales de prueba:" -ForegroundColor Yellow
Write-Host "   Admin: admin@nucleoactivo.cl / admin1234" -ForegroundColor White
Write-Host "   Cliente: pedro.sanchez@gmail.com / password123" -ForegroundColor White
Write-Host ""
