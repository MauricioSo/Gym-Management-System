import { PrismaClient, UserRole, Discipline, PaymentStatus, ReservationStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting database seed...');

    // Clear existing data
    await prisma.reservation.deleteMany();
    await prisma.class.deleteMany();
    await prisma.user.deleteMany();

    console.log('✅ Cleared existing data');

    // Create Admin User
    const adminPassword = await bcrypt.hash('admin1234', 10);
    const admin = await prisma.user.create({
        data: {
            email: 'admin@nucleoactivo.cl',
            password: adminPassword,
            name: 'Admin Núcleo Activo',
            role: UserRole.ADMIN,
        },
    });

    console.log('✅ Created admin user:', admin.email);

    // Create Test Client Users
    const clientPassword = await bcrypt.hash('password123', 10);

    const client1 = await prisma.user.create({
        data: {
            email: 'pedro.sanchez@gmail.com',
            password: clientPassword,
            name: 'Pedro Sánchez',
            rut: '12345678-9',
            phone: '+56912345678',
            role: UserRole.CLIENT,
        },
    });

    const client2 = await prisma.user.create({
        data: {
            email: 'maria.lopez@gmail.com',
            password: clientPassword,
            name: 'María López',
            rut: '98765432-1',
            phone: '+56987654321',
            role: UserRole.CLIENT,
        },
    });

    const client3 = await prisma.user.create({
        data: {
            email: 'luis.gonzalez@gmail.com',
            password: clientPassword,
            name: 'Luis González',
            rut: '11223344-5',
            phone: '+56911223344',
            role: UserRole.CLIENT,
        },
    });

    console.log('✅ Created 3 client users');

    // Create Classes
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(today);
    dayAfter.setDate(dayAfter.getDate() + 2);

    const class1 = await prisma.class.create({
        data: {
            name: 'Functional CrossFit - Morning',
            instructor: 'Carlos Méndez',
            date: tomorrow,
            time: '08:00',
            duration: 60,
            capacity: 12,
            occupied: 2,
            price: 8000,
            minDeposit: 2400, // 30%
            discipline: Discipline.CROSSFIT,
            image: '/images/crossfit.jpg',
        },
    });

    const class2 = await prisma.class.create({
        data: {
            name: 'Vinyasa Yoga - Sunset',
            instructor: 'Sofia Rodriguez',
            date: tomorrow,
            time: '18:00',
            duration: 60,
            capacity: 15,
            occupied: 15, // Full class
            price: 6000,
            minDeposit: 1800, // 30%
            discipline: Discipline.YOGA,
            image: '/images/yoga.jpg',
        },
    });

    const class3 = await prisma.class.create({
        data: {
            name: 'Olympic Lifting - Pro',
            instructor: 'Juan Martinez',
            date: dayAfter,
            time: '10:00',
            duration: 90,
            capacity: 6,
            occupied: 1,
            price: 10000,
            minDeposit: 3000, // 30%
            discipline: Discipline.LIFTING,
            image: '/images/lifting.jpg',
        },
    });

    const class4 = await prisma.class.create({
        data: {
            name: 'Functional CrossFit - Evening',
            instructor: 'Carlos Méndez',
            date: dayAfter,
            time: '19:00',
            duration: 60,
            capacity: 12,
            occupied: 0,
            price: 8000,
            minDeposit: 2400,
            discipline: Discipline.CROSSFIT,
            image: '/images/crossfit.jpg',
        },
    });

    const class5 = await prisma.class.create({
        data: {
            name: 'Boxing Fundamentals',
            instructor: 'Roberto Silva',
            date: tomorrow,
            time: '17:00',
            duration: 60,
            capacity: 10,
            occupied: 3,
            price: 7000,
            minDeposit: 2100,
            discipline: Discipline.BOXING,
            image: '/images/boxing.jpg',
        },
    });

    console.log('✅ Created 5 classes');

    // Create Reservations
    await prisma.reservation.create({
        data: {
            userId: client1.id,
            classId: class1.id,
            amountPaid: 2400,
            totalPrice: 8000,
            debt: 5600,
            paymentStatus: PaymentStatus.PARTIAL,
            status: ReservationStatus.CONFIRMED,
        },
    });

    await prisma.reservation.create({
        data: {
            userId: client2.id,
            classId: class1.id,
            amountPaid: 8000,
            totalPrice: 8000,
            debt: 0,
            paymentStatus: PaymentStatus.COMPLETE,
            status: ReservationStatus.CONFIRMED,
        },
    });

    await prisma.reservation.create({
        data: {
            userId: client3.id,
            classId: class2.id,
            amountPaid: 6000,
            totalPrice: 6000,
            debt: 0,
            paymentStatus: PaymentStatus.COMPLETE,
            status: ReservationStatus.RESCHEDULED,
        },
    });

    await prisma.reservation.create({
        data: {
            userId: client1.id,
            classId: class3.id,
            amountPaid: 10000,
            totalPrice: 10000,
            debt: 0,
            paymentStatus: PaymentStatus.COMPLETE,
            status: ReservationStatus.CONFIRMED,
        },
    });

    console.log('✅ Created 4 reservations');

    console.log('🎉 Seed completed successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('Admin: admin@nucleoactivo.cl / admin1234');
    console.log('Client: pedro.sanchez@gmail.com / password123');
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
