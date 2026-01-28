import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach, vi } from 'vitest';
import { ApiService, isAuthenticated } from '../../api';
import { server } from '../mocks/server';
import { UserRole } from '../../types';

// Setup MSW
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterAll(() => server.close());
afterEach(() => {
    server.resetHandlers();
    ApiService.logout(); // Reset auth state
});

describe('ApiService', () => {
    describe('Authentication', () => {
        describe('auth (login)', () => {
            it('returns success and user data for valid credentials', async () => {
                const result = await ApiService.auth(
                    UserRole.CLIENT,
                    'pedro.sanchez@gmail.com',
                    'password123'
                );

                expect(result.success).toBe(true);
                expect(result.user).toBeDefined();
                expect(result.user?.email).toBe('pedro.sanchez@gmail.com');
            });

            it('returns success false for invalid credentials', async () => {
                const result = await ApiService.auth(
                    UserRole.CLIENT,
                    'wrong@example.com',
                    'wrongpassword'
                );

                expect(result.success).toBe(false);
                expect(result.user).toBeUndefined();
            });

            it('returns success false when email or password is missing', async () => {
                const result = await ApiService.auth(UserRole.CLIENT);

                expect(result.success).toBe(false);
            });

            it('sets authentication token after successful login', async () => {
                expect(isAuthenticated()).toBe(false);

                await ApiService.auth(
                    UserRole.CLIENT,
                    'pedro.sanchez@gmail.com',
                    'password123'
                );

                expect(isAuthenticated()).toBe(true);
            });
        });

        describe('register', () => {
            it('returns success and user data for valid registration', async () => {
                const result = await ApiService.register(
                    'New User',
                    'newuser@example.com',
                    'password123'
                );

                expect(result.success).toBe(true);
                expect(result.user).toBeDefined();
                expect(result.user?.email).toBe('newuser@example.com');
            });

            it('returns error message when email already exists', async () => {
                const result = await ApiService.register(
                    'Existing User',
                    'existing@example.com',
                    'password123'
                );

                expect(result.success).toBe(false);
                expect(result.message).toBe('Email already exists');
            });

            it('returns validation error for short password', async () => {
                const result = await ApiService.register(
                    'Test User',
                    'test@example.com',
                    '12345' // Less than 6 characters
                );

                expect(result.success).toBe(false);
                expect(result.message).toContain('password must be longer');
            });

            it('accepts optional rut and phone parameters', async () => {
                const result = await ApiService.register(
                    'New User',
                    'newuser2@example.com',
                    'password123',
                    '12.345.678-9',
                    '+56912345678'
                );

                expect(result.success).toBe(true);
            });
        });

        describe('logout', () => {
            it('clears authentication token', async () => {
                await ApiService.auth(
                    UserRole.CLIENT,
                    'pedro.sanchez@gmail.com',
                    'password123'
                );

                expect(isAuthenticated()).toBe(true);

                ApiService.logout();

                expect(isAuthenticated()).toBe(false);
            });
        });

        describe('isAuthenticated', () => {
            it('returns false when not logged in', () => {
                expect(isAuthenticated()).toBe(false);
            });

            it('returns true after login', async () => {
                await ApiService.auth(
                    UserRole.CLIENT,
                    'pedro.sanchez@gmail.com',
                    'password123'
                );

                expect(isAuthenticated()).toBe(true);
            });
        });
    });

    describe('Classes', () => {
        describe('getClasses', () => {
            it('returns list of classes', async () => {
                const classes = await ApiService.getClasses();

                expect(Array.isArray(classes)).toBe(true);
                expect(classes.length).toBeGreaterThan(0);
                expect(classes[0]).toHaveProperty('id');
                expect(classes[0]).toHaveProperty('name');
                expect(classes[0]).toHaveProperty('discipline');
            });
        });

        describe('getClassById', () => {
            it('returns class for valid ID', async () => {
                const classSession = await ApiService.getClassById(1);

                expect(classSession).toBeDefined();
                expect(classSession?.id).toBe(1);
            });

            it('returns null for invalid ID', async () => {
                const classSession = await ApiService.getClassById(99999);

                expect(classSession).toBeNull();
            });
        });

        describe('createClass', () => {
            beforeEach(async () => {
                await ApiService.auth(UserRole.ADMIN, 'admin@nucleoactivo.cl', 'admin1234');
            });

            it('creates a new class', async () => {
                const newClass = await ApiService.createClass({
                    name: 'New Test Class',
                    discipline: 'CROSSFIT',
                    date: '2026-02-15',
                    time: '10:00',
                    duration: 60,
                    capacity: 20,
                    price: 15000,
                });

                expect(newClass).toBeDefined();
                expect(newClass?.name).toBe('New Test Class');
            });
        });
    });

    describe('Reservations', () => {
        beforeEach(async () => {
            await ApiService.auth(UserRole.CLIENT, 'pedro.sanchez@gmail.com', 'password123');
        });

        describe('getMyReservations', () => {
            it('returns user reservations', async () => {
                const reservations = await ApiService.getMyReservations();

                expect(Array.isArray(reservations)).toBe(true);
            });
        });

        describe('createReservation', () => {
            it('creates a new reservation', async () => {
                const reservation = await ApiService.createReservation(1, 15000);

                expect(reservation).toBeDefined();
                expect(reservation?.classId).toBe(1);
                expect(reservation?.amountPaid).toBe(15000);
            });

            it('returns null when class is full', async () => {
                const reservation = await ApiService.createReservation(3, 18000); // Class 3 is full

                expect(reservation).toBeNull();
            });
        });

        describe('updatePayment', () => {
            it('updates payment for a reservation', async () => {
                const updated = await ApiService.updatePayment('res-2', 5000);

                expect(updated).toBeDefined();
                expect(updated?.amountPaid).toBeGreaterThan(3600);
            });
        });

        describe('rescheduleReservation', () => {
            it('reschedules a reservation to a new class', async () => {
                const rescheduled = await ApiService.rescheduleReservation('res-1', 2);

                expect(rescheduled).toBeDefined();
                expect(rescheduled?.classId).toBe(2);
            });
        });

        describe('cancelReservation', () => {
            it('cancels a reservation', async () => {
                const result = await ApiService.cancelReservation('res-1');

                expect(result).toBe(true);
            });
        });
    });

    describe('Statistics', () => {
        beforeEach(async () => {
            await ApiService.auth(UserRole.ADMIN, 'admin@nucleoactivo.cl', 'admin1234');
        });

        describe('getStatistics', () => {
            it('returns statistics data', async () => {
                const stats = await ApiService.getStatistics();

                expect(stats).toBeDefined();
                expect(stats).toHaveProperty('totalReservations');
                expect(stats).toHaveProperty('totalRevenue');
                expect(stats).toHaveProperty('pendingDebt');
            });
        });
    });

    describe('User Management', () => {
        beforeEach(async () => {
            await ApiService.auth(UserRole.CLIENT, 'pedro.sanchez@gmail.com', 'password123');
        });

        describe('getCurrentUser', () => {
            it('returns current user data', async () => {
                const user = await ApiService.getCurrentUser();

                expect(user).toBeDefined();
                expect(user?.email).toBe('pedro.sanchez@gmail.com');
            });
        });

        describe('updateUser', () => {
            it('updates user profile', async () => {
                const updated = await ApiService.updateUser({
                    name: 'Updated Name',
                    phone: '+56911112222',
                });

                expect(updated).toBeDefined();
                expect(updated?.name).toBe('Updated Name');
            });
        });

        describe('deleteUser', () => {
            it('deletes user account', async () => {
                const result = await ApiService.deleteUser();

                expect(result).toBe(true);
            });
        });
    });
});
