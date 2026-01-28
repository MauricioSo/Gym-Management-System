import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '../test-utils';
import ClientDashboard from '../../pages/ClientDashboard';
import { mockClientUser, mockReservations, mockClasses, createMockReservation } from '../mocks/mockData';
import { ReservationStatus, PaymentStatus } from '../../types';

describe('ClientDashboard', () => {
    const mockOnReschedule = vi.fn();
    const mockOnNavigateBook = vi.fn();
    const mockOnProfileClick = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('Rendering', () => {
        it('shows login message when user is not provided', () => {
            render(
                <ClientDashboard
                    user={null}
                    reservations={[]}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            expect(screen.getByText(/please log in/i)).toBeInTheDocument();
        });

        it('displays user welcome message', () => {
            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={mockReservations}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            expect(screen.getByText(`Welcome back, ${mockClientUser.name}`)).toBeInTheDocument();
        });

        it('displays user avatar with first letter', () => {
            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={mockReservations}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            expect(screen.getByText('P')).toBeInTheDocument(); // First letter of Pedro
        });

        it('shows tabs for upcoming and history', () => {
            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={mockReservations}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            expect(screen.getByText('Upcoming Classes')).toBeInTheDocument();
            expect(screen.getByText(/history & past/i)).toBeInTheDocument();
        });
    });

    describe('Upcoming Classes Tab', () => {
        it('shows upcoming reservations', () => {
            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={mockReservations}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            expect(screen.getByText('CrossFit Morning')).toBeInTheDocument();
            expect(screen.getByText('Yoga Flow')).toBeInTheDocument();
        });

        it('shows empty state when no upcoming classes', () => {
            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={[]}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            expect(screen.getByText(/you have no upcoming classes/i)).toBeInTheDocument();
        });

        it('shows Book a Class button in empty state', () => {
            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={[]}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            const bookButton = screen.getByRole('button', { name: /book a class/i });
            expect(bookButton).toBeInTheDocument();

            fireEvent.click(bookButton);
            expect(mockOnNavigateBook).toHaveBeenCalled();
        });

        it('shows reschedule button for each reservation', () => {
            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={mockReservations}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            const rescheduleButtons = screen.getAllByText('Reschedule');
            expect(rescheduleButtons.length).toBe(2);
        });
    });

    describe('Payment Status Display', () => {
        it('shows pending balance for partial payments', () => {
            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={mockReservations}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            // Yoga Flow has partial payment with debt of 8400
            expect(screen.getByText(/due: \$8,400/i)).toBeInTheDocument();
        });

        it('shows Pay Balance button for partial payments', () => {
            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={mockReservations}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            expect(screen.getByText('Pay Balance')).toBeInTheDocument();
        });
    });

    describe('History Tab', () => {
        it('switches to history tab when clicked', async () => {
            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={mockReservations}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            const historyTab = screen.getByText(/history & past/i);
            fireEvent.click(historyTab);

            await waitFor(() => {
                expect(historyTab).toHaveClass('border-brand-green');
            });
        });

        it('shows past and cancelled reservations in history tab', async () => {
            const pastReservation = createMockReservation({
                id: 'past-res-1',
                classDate: '2025-01-01', // Past date
                className: 'Past CrossFit Class',
                status: ReservationStatus.CONFIRMED,
            });

            const cancelledReservation = createMockReservation({
                id: 'cancelled-res-1',
                classDate: '2026-02-01',
                className: 'Cancelled Class',
                status: ReservationStatus.CANCELLED,
            });

            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={[pastReservation, cancelledReservation]}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            const historyTab = screen.getByText(/history & past/i);
            fireEvent.click(historyTab);

            await waitFor(() => {
                expect(screen.getByText('Past CrossFit Class')).toBeInTheDocument();
                expect(screen.getByText('Cancelled Class')).toBeInTheDocument();
            });
        });

        it('shows CANCELLED badge for cancelled reservations', async () => {
            const cancelledReservation = createMockReservation({
                id: 'cancelled-res-1',
                classDate: '2026-02-01',
                className: 'Cancelled Class',
                status: ReservationStatus.CANCELLED,
            });

            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={[cancelledReservation]}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            const historyTab = screen.getByText(/history & past/i);
            fireEvent.click(historyTab);

            await waitFor(() => {
                expect(screen.getByText('CANCELLED')).toBeInTheDocument();
            });
        });
    });

    describe('Reschedule Modal', () => {
        it('opens reschedule modal when reschedule button is clicked', async () => {
            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={mockReservations}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            const rescheduleButtons = screen.getAllByText('Reschedule');
            fireEvent.click(rescheduleButtons[0]);

            await waitFor(() => {
                expect(screen.getByText('Reschedule Class')).toBeInTheDocument();
            });
        });

        it('shows available classes for reschedule', async () => {
            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={mockReservations}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            const rescheduleButtons = screen.getAllByText('Reschedule');
            fireEvent.click(rescheduleButtons[0]);

            await waitFor(() => {
                // Should show classes that are not the current one and have spots available
                expect(screen.getByText('Yoga Flow')).toBeInTheDocument();
                expect(screen.getByText('Boxing Basics')).toBeInTheDocument();
            });
        });

        it('calls onReschedule when new class is selected', async () => {
            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={mockReservations}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            const rescheduleButtons = screen.getAllByText('Reschedule');
            fireEvent.click(rescheduleButtons[0]);

            await waitFor(() => {
                expect(screen.getByText('Reschedule Class')).toBeInTheDocument();
            });

            // Click on a new class
            const yogaClass = screen.getAllByText('Yoga Flow')[1]; // The one in the modal
            fireEvent.click(yogaClass.closest('div')!);

            expect(mockOnReschedule).toHaveBeenCalledWith('res-1', 2, 1);
        });

        it('closes reschedule modal when cancel is clicked', async () => {
            render(
                <ClientDashboard
                    user={mockClientUser}
                    reservations={mockReservations}
                    classes={mockClasses}
                    onReschedule={mockOnReschedule}
                    onNavigateBook={mockOnNavigateBook}
                    onProfileClick={mockOnProfileClick}
                />
            );

            const rescheduleButtons = screen.getAllByText('Reschedule');
            fireEvent.click(rescheduleButtons[0]);

            await waitFor(() => {
                expect(screen.getByText('Reschedule Class')).toBeInTheDocument();
            });

            const cancelButton = screen.getByRole('button', { name: /cancel/i });
            fireEvent.click(cancelButton);

            await waitFor(() => {
                expect(screen.queryByText('Reschedule Class')).not.toBeInTheDocument();
            });
        });
    });
});
