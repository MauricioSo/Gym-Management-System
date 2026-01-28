import { UserRole, PaymentStatus, ReservationStatus, ClassSession, Reservation, User } from '../../types';

// Mock Users
export const mockClientUser: User = {
    id: 'user-123',
    name: 'Pedro Sánchez',
    email: 'pedro.sanchez@gmail.com',
    role: UserRole.CLIENT,
    phone: '+56912345678',
    rut: '12.345.678-9',
};

export const mockAdminUser: User = {
    id: 'admin-123',
    name: 'Admin User',
    email: 'admin@nucleoactivo.cl',
    role: UserRole.ADMIN,
    phone: '+56911111111',
};

// Mock Classes
export const mockClasses: ClassSession[] = [
    {
        id: 1,
        name: 'CrossFit Morning',
        discipline: 'CROSSFIT',
        date: '2026-01-30',
        time: '08:00',
        duration: 60,
        capacity: 20,
        occupied: 15,
        price: 15000,
        minDeposit: 4500,
        coach: 'John Smith',
        image: 'https://example.com/crossfit.jpg',
    },
    {
        id: 2,
        name: 'Yoga Flow',
        discipline: 'YOGA',
        date: '2026-01-30',
        time: '10:00',
        duration: 75,
        capacity: 15,
        occupied: 10,
        price: 12000,
        minDeposit: 3600,
        coach: 'Maria Garcia',
        image: 'https://example.com/yoga.jpg',
    },
    {
        id: 3,
        name: 'Power Lifting',
        discipline: 'LIFTING',
        date: '2026-01-31',
        time: '18:00',
        duration: 90,
        capacity: 12,
        occupied: 12, // Full class
        price: 18000,
        minDeposit: 5400,
        coach: 'Carlos Rodriguez',
        image: 'https://example.com/lifting.jpg',
    },
    {
        id: 4,
        name: 'Boxing Basics',
        discipline: 'BOXING',
        date: '2026-02-01',
        time: '19:00',
        duration: 60,
        capacity: 10,
        occupied: 5,
        price: 14000,
        minDeposit: 4200,
        coach: 'Roberto Duran',
        image: 'https://example.com/boxing.jpg',
    },
];

// Mock Reservations
export const mockReservations: Reservation[] = [
    {
        id: 'res-1',
        userId: 'user-123',
        userName: 'Pedro Sánchez',
        classId: 1,
        className: 'CrossFit Morning',
        classDate: '2026-01-30',
        classTime: '08:00',
        amountPaid: 15000,
        totalPrice: 15000,
        debt: 0,
        paymentStatus: PaymentStatus.COMPLETE,
        status: ReservationStatus.CONFIRMED,
        bookingDate: '2026-01-28',
        class: mockClasses[0],
    },
    {
        id: 'res-2',
        userId: 'user-123',
        userName: 'Pedro Sánchez',
        classId: 2,
        className: 'Yoga Flow',
        classDate: '2026-01-30',
        classTime: '10:00',
        amountPaid: 3600,
        totalPrice: 12000,
        debt: 8400,
        paymentStatus: PaymentStatus.PARTIAL,
        status: ReservationStatus.CONFIRMED,
        bookingDate: '2026-01-28',
        class: mockClasses[1],
    },
];

// Mock API Responses
export const mockLoginResponse = {
    access_token: 'mock-jwt-token-12345',
    user: mockClientUser,
};

export const mockRegisterResponse = {
    access_token: 'mock-jwt-token-new-user',
    user: {
        id: 'new-user-123',
        name: 'New User',
        email: 'newuser@example.com',
        role: UserRole.CLIENT,
    },
};

// Helper functions
export const createMockClass = (overrides: Partial<ClassSession> = {}): ClassSession => ({
    id: Math.floor(Math.random() * 1000),
    name: 'Test Class',
    discipline: 'CROSSFIT',
    date: '2026-02-01',
    time: '10:00',
    duration: 60,
    capacity: 20,
    occupied: 0,
    price: 15000,
    minDeposit: 4500,
    coach: 'Test Coach',
    image: 'https://example.com/test.jpg',
    ...overrides,
});

export const createMockReservation = (overrides: Partial<Reservation> = {}): Reservation => ({
    id: `res-${Math.floor(Math.random() * 1000)}`,
    userId: 'user-123',
    userName: 'Test User',
    classId: 1,
    className: 'Test Class',
    classDate: '2026-02-01',
    classTime: '10:00',
    amountPaid: 15000,
    totalPrice: 15000,
    debt: 0,
    paymentStatus: PaymentStatus.COMPLETE,
    status: ReservationStatus.CONFIRMED,
    bookingDate: '2026-01-28',
    ...overrides,
});
