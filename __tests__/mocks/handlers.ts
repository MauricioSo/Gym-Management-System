import { http, HttpResponse } from 'msw';
import { mockClasses, mockReservations, mockLoginResponse, mockRegisterResponse, mockClientUser } from './mockData';

const API_URL = 'http://localhost:3001/api';

export const handlers = [
    // Auth endpoints
    http.post(`${API_URL}/auth/login`, async ({ request }) => {
        const body = await request.json() as { email: string; password: string };

        if (body.email === 'admin@nucleoactivo.cl' && body.password === 'admin1234') {
            return HttpResponse.json({
                access_token: 'mock-admin-token',
                user: { ...mockClientUser, role: 'ADMIN', email: 'admin@nucleoactivo.cl', name: 'Admin User' },
            });
        }

        if (body.email === 'pedro.sanchez@gmail.com' && body.password === 'password123') {
            return HttpResponse.json(mockLoginResponse);
        }

        return HttpResponse.json(
            { message: 'Invalid credentials' },
            { status: 401 }
        );
    }),

    http.post(`${API_URL}/auth/register`, async ({ request }) => {
        const body = await request.json() as { email: string; password: string; name: string };

        if (body.email === 'existing@example.com') {
            return HttpResponse.json(
                { message: 'Email already exists' },
                { status: 409 }
            );
        }

        if (body.password.length < 6) {
            return HttpResponse.json(
                { message: ['password must be longer than or equal to 6 characters'] },
                { status: 400 }
            );
        }

        return HttpResponse.json(mockRegisterResponse, { status: 201 });
    }),

    http.get(`${API_URL}/auth/me`, () => {
        return HttpResponse.json(mockClientUser);
    }),

    // Classes endpoints
    http.get(`${API_URL}/classes`, () => {
        return HttpResponse.json(mockClasses);
    }),

    http.get(`${API_URL}/classes/:id`, ({ params }) => {
        const classId = Number(params.id);
        const foundClass = mockClasses.find(c => c.id === classId);

        if (!foundClass) {
            return HttpResponse.json(
                { message: 'Class not found' },
                { status: 404 }
            );
        }

        return HttpResponse.json(foundClass);
    }),

    http.post(`${API_URL}/classes`, async ({ request }) => {
        const body = await request.json() as Record<string, unknown>;
        return HttpResponse.json(
            { id: 999, ...body },
            { status: 201 }
        );
    }),

    // Reservations endpoints
    http.get(`${API_URL}/reservations`, () => {
        return HttpResponse.json(mockReservations);
    }),

    http.get(`${API_URL}/reservations/my-reservations`, () => {
        return HttpResponse.json(mockReservations);
    }),

    http.post(`${API_URL}/reservations`, async ({ request }) => {
        const body = await request.json() as { classId: number; amountPaid: number };
        const foundClass = mockClasses.find(c => c.id === body.classId);

        if (!foundClass) {
            return HttpResponse.json(
                { message: 'Class not found' },
                { status: 404 }
            );
        }

        if (foundClass.occupied >= foundClass.capacity) {
            return HttpResponse.json(
                { message: 'Class is full' },
                { status: 400 }
            );
        }

        return HttpResponse.json({
            id: `res-new-${Date.now()}`,
            userId: 'user-123',
            classId: body.classId,
            amountPaid: body.amountPaid,
            totalPrice: foundClass.price,
            debt: foundClass.price - body.amountPaid,
            paymentStatus: body.amountPaid >= foundClass.price ? 'COMPLETE' : 'PARTIAL',
            status: 'CONFIRMED',
            class: foundClass,
        }, { status: 201 });
    }),

    http.patch(`${API_URL}/reservations/:id/payment`, async ({ params, request }) => {
        const resId = params.id as string;
        const body = await request.json() as { additionalPayment: number };
        const reservation = mockReservations.find(r => r.id === resId);

        if (!reservation) {
            return HttpResponse.json(
                { message: 'Reservation not found' },
                { status: 404 }
            );
        }

        const newAmountPaid = reservation.amountPaid + body.additionalPayment;
        return HttpResponse.json({
            ...reservation,
            amountPaid: newAmountPaid,
            debt: reservation.totalPrice - newAmountPaid,
            paymentStatus: newAmountPaid >= reservation.totalPrice ? 'COMPLETE' : 'PARTIAL',
        });
    }),

    http.patch(`${API_URL}/reservations/:id/reschedule`, async ({ params, request }) => {
        const body = await request.json() as { newClassId: number };
        const newClass = mockClasses.find(c => c.id === body.newClassId);

        if (!newClass) {
            return HttpResponse.json(
                { message: 'Class not found' },
                { status: 404 }
            );
        }

        return HttpResponse.json({
            id: `res-rescheduled-${Date.now()}`,
            userId: 'user-123',
            classId: body.newClassId,
            amountPaid: 15000,
            totalPrice: newClass.price,
            status: 'CONFIRMED',
            class: newClass,
        });
    }),

    http.delete(`${API_URL}/reservations/:id`, ({ params }) => {
        return HttpResponse.json({ message: 'Reservation cancelled' });
    }),

    // Statistics endpoint
    http.get(`${API_URL}/reservations/statistics`, () => {
        return HttpResponse.json({
            totalReservations: 25,
            confirmedReservations: 20,
            totalRevenue: 350000,
            pendingDebt: 42000,
            projectedRevenue: 392000,
        });
    }),

    // Users endpoints
    http.patch(`${API_URL}/users/me`, async ({ request }) => {
        const body = await request.json() as Record<string, unknown>;
        return HttpResponse.json({
            ...mockClientUser,
            ...body,
        });
    }),

    http.delete(`${API_URL}/users/me`, () => {
        return HttpResponse.json({ message: 'User deleted' });
    }),
];
