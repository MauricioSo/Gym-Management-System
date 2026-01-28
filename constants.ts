import { ClassSession, Reservation, PaymentStatus, ReservationStatus, User, UserRole } from './types';

export const MIN_DEPOSIT_PERCENTAGE = 0.30;
export const RESCHEDULE_HOURS_LIMIT = 12;

export const INITIAL_CLASSES: ClassSession[] = [
  {
    id: 101,
    name: "Functional CrossFit AM",
    discipline: "CrossFit",
    date: "2023-10-25",
    time: "08:00",
    duration: 60,
    capacity: 12,
    occupied: 8,
    price: 8000,
    coach: "Juan P.",
    image: "https://picsum.photos/400/300?grayscale&blur=2"
  },
  {
    id: 102,
    name: "Vinyasa Yoga Sunset",
    discipline: "Yoga",
    date: "2023-10-25",
    time: "18:00",
    duration: 60,
    capacity: 15,
    occupied: 15, // Full
    price: 6000,
    coach: "Ana M.",
    image: "https://picsum.photos/401/300?grayscale&blur=2"
  },
  {
    id: 103,
    name: "Olympic Lifting Pro",
    discipline: "Lifting",
    date: "2023-10-26",
    time: "19:00",
    duration: 90,
    capacity: 6,
    occupied: 2,
    price: 10000,
    coach: "Carlos R.",
    image: "https://picsum.photos/402/300?grayscale&blur=2"
  },
  {
    id: 104,
    name: "Boxing Fundamentals",
    discipline: "Boxing",
    date: "2023-10-27",
    time: "07:00",
    duration: 60,
    capacity: 20,
    occupied: 10,
    price: 7000,
    coach: "Sofia L.",
    image: "https://picsum.photos/403/300?grayscale&blur=2"
  },
  {
    id: 105,
    name: "Functional CrossFit PM",
    discipline: "CrossFit",
    date: "2023-10-27",
    time: "18:30",
    duration: 60,
    capacity: 12,
    occupied: 11,
    price: 8000,
    coach: "Juan P.",
    image: "https://picsum.photos/400/300?grayscale&blur=2"
  }
];

export const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: "R-01",
    userId: "user-2",
    userName: "Pedro S.",
    classId: 101,
    className: "Functional CrossFit AM",
    classDate: "2023-10-25",
    classTime: "08:00",
    amountPaid: 2400, // 30% of 8000
    totalPrice: 8000,
    paymentStatus: PaymentStatus.PARTIAL,
    status: ReservationStatus.CONFIRMED,
    bookingDate: "2023-10-20"
  },
  {
    id: "R-02",
    userId: "user-3",
    userName: "Maria L.",
    classId: 101,
    className: "Functional CrossFit AM",
    classDate: "2023-10-25",
    classTime: "08:00",
    amountPaid: 8000,
    totalPrice: 8000,
    paymentStatus: PaymentStatus.COMPLETE,
    status: ReservationStatus.CONFIRMED,
    bookingDate: "2023-10-21"
  },
  {
    id: "R-03",
    userId: "user-2", // Same user as R-01 for demo purposes
    userName: "Pedro S.",
    classId: 103,
    className: "Olympic Lifting Pro",
    classDate: "2023-10-26",
    classTime: "19:00",
    amountPaid: 10000,
    totalPrice: 10000,
    paymentStatus: PaymentStatus.COMPLETE,
    status: ReservationStatus.CONFIRMED,
    bookingDate: "2023-10-22"
  }
];

export const MOCK_USER: User = {
  id: "user-2",
  name: "Pedro S.",
  email: "pedro@example.com",
  role: UserRole.CLIENT,
  rut: "12.345.678-9",
  phone: "+56 9 1234 5678"
};

export const MOCK_ADMIN: User = {
  id: "user-1",
  name: "Admin User",
  email: "admin@nucleoactivo.cl",
  role: UserRole.ADMIN
};