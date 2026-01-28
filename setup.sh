#!/bin/bash

echo "🏋️  Núcleo Activo Gym - Setup Script"
echo "===================================="
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Start PostgreSQL
echo "📦 Starting PostgreSQL container..."
docker-compose up -d postgres

echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 5

# Navigate to backend
cd backend

# Install dependencies
echo "📥 Installing backend dependencies..."
npm install

# Generate Prisma Client
echo "🔧 Generating Prisma Client..."
npx prisma generate

# Run migrations
echo "🗄️  Running database migrations..."
npx prisma migrate dev --name init

# Seed database
echo "🌱 Seeding database..."
npm run prisma:seed

echo ""
echo "✅ Backend setup complete!"
echo ""
echo "🚀 To start the backend, run:"
echo "   cd backend && npm run start:dev"
echo ""
echo "🔑 Test credentials:"
echo "   Admin: admin@nucleoactivo.cl / admin1234"
echo "   Client: pedro.sanchez@gmail.com / password123"
