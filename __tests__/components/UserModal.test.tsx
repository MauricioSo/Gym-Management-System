import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '../test-utils';
import UserModal from '../../components/UserModal';
import { UserRole } from '../../types';

describe('UserModal', () => {
    const mockOnClose = vi.fn();
    const mockOnLogin = vi.fn();
    const mockOnRegister = vi.fn();
    const mockOnUpdateProfile = vi.fn();
    const mockOnDeleteAccount = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('Login Mode', () => {
        it('renders login form correctly', () => {
            render(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="login"
                    targetRole={UserRole.CLIENT}
                    onLogin={mockOnLogin}
                />
            );

            expect(screen.getByText('Client Login')).toBeInTheDocument();
            expect(screen.getByPlaceholderText(/john@example.com/i)).toBeInTheDocument();
            expect(screen.getByPlaceholderText('••••••')).toBeInTheDocument();
            expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
        });

        it('shows admin login title when targetRole is ADMIN', () => {
            render(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="login"
                    targetRole={UserRole.ADMIN}
                    onLogin={mockOnLogin}
                />
            );

            expect(screen.getByText('Admin Login')).toBeInTheDocument();
        });

        it('validates required fields before submission', async () => {
            render(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="login"
                    onLogin={mockOnLogin}
                />
            );

            const loginButton = screen.getByRole('button', { name: /login/i });
            fireEvent.click(loginButton);

            // Wait for any async updates
            await waitFor(() => {
                // Should not call onLogin when fields are empty
                expect(mockOnLogin).not.toHaveBeenCalled();
            });
        });

        it('calls onLogin with credentials when form is valid', async () => {
            mockOnLogin.mockResolvedValue(true);

            render(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="login"
                    onLogin={mockOnLogin}
                />
            );

            const emailInput = screen.getByPlaceholderText(/john@example.com/i);
            const passwordInput = screen.getByPlaceholderText('••••••');
            const loginButton = screen.getByRole('button', { name: /login/i });

            fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
            fireEvent.change(passwordInput, { target: { value: 'password123' } });
            fireEvent.click(loginButton);

            await waitFor(() => {
                expect(mockOnLogin).toHaveBeenCalledWith('test@example.com', 'password123', undefined);
            });
        });

        it('shows error message when login fails', async () => {
            mockOnLogin.mockResolvedValue(false);

            render(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="login"
                    onLogin={mockOnLogin}
                />
            );

            const emailInput = screen.getByPlaceholderText(/john@example.com/i);
            const passwordInput = screen.getByPlaceholderText('••••••');
            const loginButton = screen.getByRole('button', { name: /login/i });

            fireEvent.change(emailInput, { target: { value: 'wrong@example.com' } });
            fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } });
            fireEvent.click(loginButton);

            await waitFor(() => {
                expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
            });
        });
    });

    describe('Register Mode', () => {
        it('renders registration form correctly', () => {
            render(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="register"
                    onRegister={mockOnRegister}
                />
            );

            // There may be both a heading and button with "Create Account"
            const createAccountElements = screen.getAllByText(/create account/i);
            expect(createAccountElements.length).toBeGreaterThanOrEqual(1);
            expect(screen.getByPlaceholderText(/john doe/i)).toBeInTheDocument();
            expect(screen.getByPlaceholderText(/john@example.com/i)).toBeInTheDocument();
            expect(screen.getByPlaceholderText('••••••')).toBeInTheDocument();
            expect(screen.getByPlaceholderText(/12\.345\.678-9/i)).toBeInTheDocument();
        });

        it('validates required fields for registration', async () => {
            render(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="register"
                    onRegister={mockOnRegister}
                />
            );

            const registerButton = screen.getByRole('button', { name: /create account/i });
            fireEvent.click(registerButton);

            // Wait for any async updates
            await waitFor(() => {
                // Should not call onRegister when fields are empty
                expect(mockOnRegister).not.toHaveBeenCalled();
            });
        });

        it('calls onRegister with form data when valid', async () => {
            mockOnRegister.mockResolvedValue({ success: true });

            render(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="register"
                    onRegister={mockOnRegister}
                />
            );

            fireEvent.change(screen.getByPlaceholderText(/john doe/i), { target: { value: 'Test User' } });
            fireEvent.change(screen.getByPlaceholderText(/john@example.com/i), { target: { value: 'test@example.com' } });
            fireEvent.change(screen.getByPlaceholderText('••••••'), { target: { value: 'password123' } });

            fireEvent.click(screen.getByRole('button', { name: /create account/i }));

            await waitFor(() => {
                expect(mockOnRegister).toHaveBeenCalledWith(
                    'Test User',
                    'test@example.com',
                    'password123',
                    undefined,
                    undefined
                );
            });
        });

        it('shows error message from server when registration fails', async () => {
            mockOnRegister.mockResolvedValue({ success: false, message: 'Email already exists' });

            render(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="register"
                    onRegister={mockOnRegister}
                />
            );

            fireEvent.change(screen.getByPlaceholderText(/john doe/i), { target: { value: 'Test User' } });
            fireEvent.change(screen.getByPlaceholderText(/john@example.com/i), { target: { value: 'existing@example.com' } });
            fireEvent.change(screen.getByPlaceholderText('••••••'), { target: { value: 'password123' } });

            fireEvent.click(screen.getByRole('button', { name: /create account/i }));

            await waitFor(() => {
                expect(screen.getByText(/email already exists/i)).toBeInTheDocument();
            });
        });
    });

    describe('Profile Mode', () => {
        const mockUser = {
            id: 'user-123',
            name: 'John Doe',
            email: 'john@example.com',
            role: UserRole.CLIENT,
            rut: '12.345.678-9',
            phone: '+56912345678',
        };

        it('renders profile form with user data', () => {
            render(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="profile"
                    user={mockUser}
                    onUpdateProfile={mockOnUpdateProfile}
                    onDeleteAccount={mockOnDeleteAccount}
                />
            );

            expect(screen.getByText('My Profile')).toBeInTheDocument();
            expect(screen.getByText('john@example.com')).toBeInTheDocument();
            expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
        });

        it('calls onUpdateProfile when form is submitted', async () => {
            mockOnUpdateProfile.mockResolvedValue(true);

            render(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="profile"
                    user={mockUser}
                    onUpdateProfile={mockOnUpdateProfile}
                />
            );

            const updateButton = screen.getByRole('button', { name: /update profile/i });
            fireEvent.click(updateButton);

            await waitFor(() => {
                expect(mockOnUpdateProfile).toHaveBeenCalled();
            });
        });

        it('shows success message after profile update', async () => {
            mockOnUpdateProfile.mockResolvedValue(true);

            render(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="profile"
                    user={mockUser}
                    onUpdateProfile={mockOnUpdateProfile}
                />
            );

            fireEvent.click(screen.getByRole('button', { name: /update profile/i }));

            await waitFor(() => {
                expect(screen.getByText(/profile updated successfully/i)).toBeInTheDocument();
            });
        });
    });

    describe('Modal Behavior', () => {
        it('does not render when isOpen is false', () => {
            render(
                <UserModal
                    isOpen={false}
                    onClose={mockOnClose}
                    mode="login"
                    onLogin={mockOnLogin}
                />
            );

            expect(screen.queryByText('Client Login')).not.toBeInTheDocument();
        });

        it('calls onClose when close button is clicked', () => {
            render(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="login"
                    onLogin={mockOnLogin}
                />
            );

            // The close button shows "×" or similar
            const closeButtons = screen.getAllByRole('button');
            const closeButton = closeButtons.find(btn => btn.textContent?.includes('×') || btn.textContent?.includes('✕'));
            if (closeButton) {
                fireEvent.click(closeButton);
                expect(mockOnClose).toHaveBeenCalled();
            } else {
                // Fallback: click cancel button
                fireEvent.click(screen.getByRole('button', { name: /cancel/i }));
                expect(mockOnClose).toHaveBeenCalled();
            }
        });

        it('calls onClose when cancel button is clicked', () => {
            render(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="login"
                    onLogin={mockOnLogin}
                />
            );

            const cancelButton = screen.getByRole('button', { name: /cancel/i });
            fireEvent.click(cancelButton);

            expect(mockOnClose).toHaveBeenCalled();
        });

        it('resets form data when modal is reopened', async () => {
            const { rerender } = render(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="login"
                    onLogin={mockOnLogin}
                />
            );

            const emailInput = screen.getByPlaceholderText(/john@example.com/i);
            fireEvent.change(emailInput, { target: { value: 'test@example.com' } });

            // Close modal
            rerender(
                <UserModal
                    isOpen={false}
                    onClose={mockOnClose}
                    mode="login"
                    onLogin={mockOnLogin}
                />
            );

            // Reopen modal
            rerender(
                <UserModal
                    isOpen={true}
                    onClose={mockOnClose}
                    mode="login"
                    onLogin={mockOnLogin}
                />
            );

            const reopenedEmailInput = screen.getByPlaceholderText(/john@example.com/i);
            expect(reopenedEmailInput).toHaveValue('');
        });
    });
});
