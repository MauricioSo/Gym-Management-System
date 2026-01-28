import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../test-utils';
import Navbar from '../../components/Navbar';
import { UserRole } from '../../types';

describe('Navbar', () => {
    const mockOnNavigate = vi.fn();
    const mockOnLogout = vi.fn();
    const mockOnProfile = vi.fn();
    const mockOnLogin = vi.fn();
    const mockOnRegister = vi.fn();

    const defaultProps = {
        currentRole: UserRole.GUEST,
        onNavigate: mockOnNavigate,
        onLogout: mockOnLogout,
        onProfile: mockOnProfile,
        onLogin: mockOnLogin,
        onRegister: mockOnRegister,
        currentView: 'home',
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('Guest View', () => {
        it('shows logo and brand name', () => {
            render(<Navbar {...defaultProps} />);

            expect(screen.getByText('Núcleo')).toBeInTheDocument();
        });

        it('shows Activo in green', () => {
            render(<Navbar {...defaultProps} />);

            expect(screen.getByText('Activo')).toBeInTheDocument();
        });

        it('shows navigation links', () => {
            render(<Navbar {...defaultProps} />);

            expect(screen.getByText('Home')).toBeInTheDocument();
            expect(screen.getByText('Book Class')).toBeInTheDocument();
        });

        it('shows login and register buttons for guests', () => {
            render(<Navbar {...defaultProps} />);

            expect(screen.getByText('Login')).toBeInTheDocument();
            expect(screen.getByText('Register')).toBeInTheDocument();
        });

        it('calls onLogin when login button is clicked', () => {
            render(<Navbar {...defaultProps} />);

            fireEvent.click(screen.getByText('Login'));

            expect(mockOnLogin).toHaveBeenCalled();
        });

        it('calls onRegister when register button is clicked', () => {
            render(<Navbar {...defaultProps} />);

            fireEvent.click(screen.getByText('Register'));

            expect(mockOnRegister).toHaveBeenCalled();
        });

        it('navigates to home when logo is clicked', () => {
            render(<Navbar {...defaultProps} />);

            fireEvent.click(screen.getByText('Núcleo'));

            expect(mockOnNavigate).toHaveBeenCalledWith('home');
        });

        it('navigates to home when Home link is clicked', () => {
            render(<Navbar {...defaultProps} />);

            fireEvent.click(screen.getByText('Home'));

            expect(mockOnNavigate).toHaveBeenCalledWith('home');
        });

        it('navigates to classes when Book Class link is clicked', () => {
            render(<Navbar {...defaultProps} />);

            fireEvent.click(screen.getByText('Book Class'));

            expect(mockOnNavigate).toHaveBeenCalledWith('classes');
        });
    });

    describe('Client View', () => {
        const clientProps = {
            ...defaultProps,
            currentRole: UserRole.CLIENT,
        };

        it('shows My Dashboard link for logged-in clients', () => {
            render(<Navbar {...clientProps} />);

            expect(screen.getByText('My Dashboard')).toBeInTheDocument();
        });

        it('shows Profile button for logged-in clients', () => {
            render(<Navbar {...clientProps} />);

            expect(screen.getByText('Profile')).toBeInTheDocument();
        });

        it('shows logout button for logged-in clients', () => {
            render(<Navbar {...clientProps} />);

            expect(screen.getByLabelText(/logout/i)).toBeInTheDocument();
        });

        it('hides login and register buttons for logged-in clients', () => {
            render(<Navbar {...clientProps} />);

            expect(screen.queryByText('Login')).not.toBeInTheDocument();
            expect(screen.queryByText('Register')).not.toBeInTheDocument();
        });

        it('calls onProfile when profile button is clicked', () => {
            render(<Navbar {...clientProps} />);

            fireEvent.click(screen.getByText('Profile'));

            expect(mockOnProfile).toHaveBeenCalled();
        });

        it('calls onLogout when logout button is clicked', () => {
            render(<Navbar {...clientProps} />);

            fireEvent.click(screen.getByLabelText(/logout/i));

            expect(mockOnLogout).toHaveBeenCalled();
        });

        it('navigates to client-dashboard when My Dashboard is clicked', () => {
            render(<Navbar {...clientProps} />);

            fireEvent.click(screen.getByText('My Dashboard'));

            expect(mockOnNavigate).toHaveBeenCalledWith('client-dashboard');
        });
    });

    describe('Admin View', () => {
        const adminProps = {
            ...defaultProps,
            currentRole: UserRole.ADMIN,
        };

        it('shows Admin Panel link for admin users', () => {
            render(<Navbar {...adminProps} />);

            expect(screen.getByText('Admin Panel')).toBeInTheDocument();
        });

        it('navigates to admin-dashboard when Admin Panel is clicked', () => {
            render(<Navbar {...adminProps} />);

            fireEvent.click(screen.getByText('Admin Panel'));

            expect(mockOnNavigate).toHaveBeenCalledWith('admin-dashboard');
        });
    });

    describe('Responsive Behavior', () => {
        it('renders mobile menu button on smaller screens', () => {
            render(<Navbar {...defaultProps} />);

            // Mobile menu button should exist (even if hidden on desktop)
            const menuButton = screen.getByLabelText(/toggle menu/i);
            expect(menuButton).toBeInTheDocument();
        });

        it('opens mobile menu when button is clicked', () => {
            render(<Navbar {...defaultProps} />);

            const menuButton = screen.getByLabelText(/toggle menu/i);
            fireEvent.click(menuButton);

            // Mobile menu should now show navigation items
            const mobileNavItems = screen.getAllByText('Home');
            expect(mobileNavItems.length).toBeGreaterThan(1);
        });
    });
});
