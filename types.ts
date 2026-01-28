export enum UserRole {
  GUEST = 'GUEST',
  CLIENT = 'CLIENT',
  ADMIN = 'ADMIN'
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PARTIAL = 'PARTIAL',
  COMPLETE = 'COMPLETE'
}

export enum ReservationStatus {
  CONFIRMED = 'CONFIRMED',
  RESCHEDULED = 'RESCHEDULED',
  CANCELLED = 'CANCELLED'
}

export interface ClassSession {
  id: number;
  name: string;
  discipline: 'CrossFit' | 'Yoga' | 'Boxing' | 'Lifting' | 'CROSSFIT' | 'YOGA' | 'BOXING' | 'LIFTING';
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  duration: number; // minutes
  capacity: number;
  occupied: number;
  price: number;
  minDeposit?: number;
  coach?: string;
  instructor?: string;
  image?: string;
}

export interface Reservation {
  id: string;
  userId: string;
  userName?: string;
  classId: number;
  className?: string;
  classDate?: string;
  classTime?: string;
  amountPaid: number;
  totalPrice: number;
  debt?: number;
  paymentStatus: PaymentStatus;
  status: ReservationStatus;
  bookingDate?: string;
  createdAt?: string;
  // Backend includes nested class object
  class?: ClassSession;
  user?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  rut?: string;
  phone?: string;
}

export interface KPI {
  revenue: number;
  projected: number;
  occupancyRate: number;
  totalBookings: number;
}