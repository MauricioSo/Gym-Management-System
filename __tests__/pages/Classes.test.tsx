import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '../test-utils';
import Classes from '../../pages/Classes';
import { mockClasses, mockClientUser } from '../mocks/mockData';
import { UserRole } from '../../types';

describe('Classes Page', () => {
    const mockOnCreateReservation = vi.fn();
    const mockOnLoginRequest = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('Rendering', () => {
        it('renders the class schedule heading', () => {
            render(
                <Classes
                    classes={mockClasses}
                    user={null}
                    role={UserRole.GUEST}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            expect(screen.getByText('Class Schedule')).toBeInTheDocument();
        });

        it('displays all classes when no filter is applied', () => {
            render(
                <Classes
                    classes={mockClasses}
                    user={null}
                    role={UserRole.GUEST}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            expect(screen.getByText('CrossFit Morning')).toBeInTheDocument();
            expect(screen.getByText('Yoga Flow')).toBeInTheDocument();
            expect(screen.getByText('Power Lifting')).toBeInTheDocument();
            expect(screen.getByText('Boxing Basics')).toBeInTheDocument();
        });

        it('shows class details correctly', () => {
            render(
                <Classes
                    classes={mockClasses}
                    user={null}
                    role={UserRole.GUEST}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            // Check price is displayed
            expect(screen.getByText('$15,000')).toBeInTheDocument();

            // Check coach is displayed
            expect(screen.getByText('Coach John Smith')).toBeInTheDocument();

            // Check available spots
            expect(screen.getByText('5 spots left')).toBeInTheDocument();
        });

        it('shows "SOLD OUT" for full classes', () => {
            render(
                <Classes
                    classes={mockClasses}
                    user={null}
                    role={UserRole.GUEST}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            expect(screen.getByText('SOLD OUT')).toBeInTheDocument();
        });

        it('disables Book button for full classes', () => {
            render(
                <Classes
                    classes={mockClasses}
                    user={null}
                    role={UserRole.GUEST}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            const fullClassButton = screen.getByText('Full Class');
            expect(fullClassButton).toBeDisabled();
        });
    });

    describe('Filtering', () => {
        it('renders all filter buttons', () => {
            render(
                <Classes
                    classes={mockClasses}
                    user={null}
                    role={UserRole.GUEST}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument();
            expect(screen.getByRole('button', { name: 'CrossFit' })).toBeInTheDocument();
            expect(screen.getByRole('button', { name: 'Yoga' })).toBeInTheDocument();
            expect(screen.getByRole('button', { name: 'Lifting' })).toBeInTheDocument();
            expect(screen.getByRole('button', { name: 'Boxing' })).toBeInTheDocument();
        });

        it('filters classes by CrossFit', async () => {
            render(
                <Classes
                    classes={mockClasses}
                    user={null}
                    role={UserRole.GUEST}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            fireEvent.click(screen.getByRole('button', { name: 'CrossFit' }));

            await waitFor(() => {
                expect(screen.getByText('CrossFit Morning')).toBeInTheDocument();
                expect(screen.queryByText('Yoga Flow')).not.toBeInTheDocument();
                expect(screen.queryByText('Power Lifting')).not.toBeInTheDocument();
                expect(screen.queryByText('Boxing Basics')).not.toBeInTheDocument();
            });
        });

        it('filters classes by Yoga', async () => {
            render(
                <Classes
                    classes={mockClasses}
                    user={null}
                    role={UserRole.GUEST}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            fireEvent.click(screen.getByRole('button', { name: 'Yoga' }));

            await waitFor(() => {
                expect(screen.queryByText('CrossFit Morning')).not.toBeInTheDocument();
                expect(screen.getByText('Yoga Flow')).toBeInTheDocument();
            });
        });

        it('shows "All" filter as active by default', () => {
            render(
                <Classes
                    classes={mockClasses}
                    user={null}
                    role={UserRole.GUEST}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            const allButton = screen.getByRole('button', { name: 'All' });
            expect(allButton).toHaveClass('bg-brand-green');
        });

        it('shows empty state when no classes match filter', () => {
            render(
                <Classes
                    classes={[]}
                    user={null}
                    role={UserRole.GUEST}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            expect(screen.getByText(/no classes found for this category/i)).toBeInTheDocument();
        });
    });

    describe('Booking Modal', () => {
        it('opens booking modal when "Book Spot" is clicked', async () => {
            render(
                <Classes
                    classes={mockClasses}
                    user={mockClientUser}
                    role={UserRole.CLIENT}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            const bookButtons = screen.getAllByText('Book Spot');
            fireEvent.click(bookButtons[0]);

            await waitFor(() => {
                expect(screen.getByText('Confirm Booking')).toBeInTheDocument();
            });
        });

        it('shows payment options in booking modal', async () => {
            render(
                <Classes
                    classes={mockClasses}
                    user={mockClientUser}
                    role={UserRole.CLIENT}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            const bookButtons = screen.getAllByText('Book Spot');
            fireEvent.click(bookButtons[0]);

            await waitFor(() => {
                expect(screen.getByText('Pay Full Amount')).toBeInTheDocument();
                expect(screen.getByText(/pay deposit/i)).toBeInTheDocument();
            });
        });

        it('shows guest warning when user is not logged in', async () => {
            render(
                <Classes
                    classes={mockClasses}
                    user={null}
                    role={UserRole.GUEST}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            const bookButtons = screen.getAllByText('Book Spot');
            fireEvent.click(bookButtons[0]);

            await waitFor(() => {
                expect(screen.getByText(/you are booking as a guest/i)).toBeInTheDocument();
            });
        });

        it('closes modal when X button is clicked', async () => {
            render(
                <Classes
                    classes={mockClasses}
                    user={mockClientUser}
                    role={UserRole.CLIENT}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            const bookButtons = screen.getAllByText('Book Spot');
            fireEvent.click(bookButtons[0]);

            await waitFor(() => {
                expect(screen.getByText('Confirm Booking')).toBeInTheDocument();
            });

            const closeButton = screen.getByText('✕');
            fireEvent.click(closeButton);

            await waitFor(() => {
                expect(screen.queryByText('Confirm Booking')).not.toBeInTheDocument();
            });
        });

        it('calls onCreateReservation when booking is confirmed', async () => {
            mockOnCreateReservation.mockResolvedValue(undefined);

            render(
                <Classes
                    classes={mockClasses}
                    user={mockClientUser}
                    role={UserRole.CLIENT}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            const bookButtons = screen.getAllByText('Book Spot');
            fireEvent.click(bookButtons[0]);

            await waitFor(() => {
                expect(screen.getByText('Confirm Booking')).toBeInTheDocument();
            });

            const proceedButton = screen.getByText(/proceed to payment/i);
            fireEvent.click(proceedButton);

            await waitFor(() => {
                expect(mockOnCreateReservation).toHaveBeenCalled();
            });
        });

        it('shows loading spinner during booking process', async () => {
            mockOnCreateReservation.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)));

            render(
                <Classes
                    classes={mockClasses}
                    user={mockClientUser}
                    role={UserRole.CLIENT}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            const bookButtons = screen.getAllByText('Book Spot');
            fireEvent.click(bookButtons[0]);

            await waitFor(() => {
                expect(screen.getByText('Confirm Booking')).toBeInTheDocument();
            });

            const proceedButton = screen.getByText(/proceed to payment/i);
            fireEvent.click(proceedButton);

            await waitFor(() => {
                expect(proceedButton).toBeDisabled();
            });
        });
    });

    describe('Payment Options', () => {
        it('selects full payment by default', async () => {
            render(
                <Classes
                    classes={mockClasses}
                    user={mockClientUser}
                    role={UserRole.CLIENT}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            const bookButtons = screen.getAllByText('Book Spot');
            fireEvent.click(bookButtons[0]);

            await waitFor(() => {
                const fullPaymentOption = screen.getByText('Pay Full Amount').closest('div');
                expect(fullPaymentOption).toHaveClass('border-brand-green');
            });
        });

        it('allows switching to partial payment', async () => {
            render(
                <Classes
                    classes={mockClasses}
                    user={mockClientUser}
                    role={UserRole.CLIENT}
                    onCreateReservation={mockOnCreateReservation}
                    onLoginRequest={mockOnLoginRequest}
                />
            );

            const bookButtons = screen.getAllByText('Book Spot');
            fireEvent.click(bookButtons[0]);

            await waitFor(() => {
                expect(screen.getByText('Confirm Booking')).toBeInTheDocument();
            });

            const partialPaymentOption = screen.getByText(/pay deposit/i).closest('div');
            fireEvent.click(partialPaymentOption!);

            await waitFor(() => {
                expect(partialPaymentOption).toHaveClass('border-brand-green');
            });
        });
    });
});
