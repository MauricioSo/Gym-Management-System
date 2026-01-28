import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '../test-utils';
import Home from '../../pages/Home';

describe('Home Page', () => {
    const mockOnBookClick = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('Hero Section', () => {
        it('renders the main heading', () => {
            render(<Home onBookClick={mockOnBookClick} />);

            // The heading says "FORGING ELITE FITNESS"
            expect(screen.getByText(/forging/i)).toBeInTheDocument();
            expect(screen.getByText(/elite/i)).toBeInTheDocument();
            expect(screen.getByText(/fitness/i)).toBeInTheDocument();
        });

        it('renders the tagline', () => {
            render(<Home onBookClick={mockOnBookClick} />);

            expect(screen.getByText(/your journey starts here/i)).toBeInTheDocument();
        });

        it('renders the Start Training CTA button', () => {
            render(<Home onBookClick={mockOnBookClick} />);

            const button = screen.getByRole('button', { name: /start training now/i });
            expect(button).toBeInTheDocument();
        });

        it('calls onBookClick when CTA button is clicked', () => {
            render(<Home onBookClick={mockOnBookClick} />);

            const button = screen.getByRole('button', { name: /start training now/i });
            fireEvent.click(button);

            expect(mockOnBookClick).toHaveBeenCalled();
        });
    });

    describe('Features Section', () => {
        it('renders the features section heading', () => {
            render(<Home onBookClick={mockOnBookClick} />);

            expect(screen.getByText(/why choose núcleo activo/i)).toBeInTheDocument();
        });

        it('displays feature cards', () => {
            render(<Home onBookClick={mockOnBookClick} />);

            expect(screen.getByText('Expert Coaching')).toBeInTheDocument();
            expect(screen.getByText('Premium Facilities')).toBeInTheDocument();
            expect(screen.getByText('Community')).toBeInTheDocument();
        });
    });

    describe('Disciplines Section', () => {
        it('shows disciplines heading', () => {
            render(<Home onBookClick={mockOnBookClick} />);

            expect(screen.getByText('Our Disciplines')).toBeInTheDocument();
        });

        it('shows available disciplines', () => {
            render(<Home onBookClick={mockOnBookClick} />);

            expect(screen.getByText('CrossFit')).toBeInTheDocument();
            expect(screen.getByText('Vinyasa Yoga')).toBeInTheDocument();
            expect(screen.getByText('Olympic Lifting')).toBeInTheDocument();
        });
    });

    describe('Testimonials Section', () => {
        it('shows testimonials section', () => {
            render(<Home onBookClick={mockOnBookClick} />);

            expect(screen.getByText(/what our athletes say/i)).toBeInTheDocument();
        });

        it('shows testimonial quote', () => {
            render(<Home onBookClick={mockOnBookClick} />);

            expect(screen.getByText(/since joining núcleo activo/i)).toBeInTheDocument();
        });

        it('shows star ratings', () => {
            render(<Home onBookClick={mockOnBookClick} />);

            // There should be 5 star icons
            const stars = document.querySelectorAll('.fill-yellow-500');
            expect(stars.length).toBe(5);
        });
    });

    describe('Responsive Layout', () => {
        it('renders without errors', () => {
            expect(() => render(<Home onBookClick={mockOnBookClick} />)).not.toThrow();
        });

        it('has proper heading hierarchy', () => {
            render(<Home onBookClick={mockOnBookClick} />);

            const h1 = screen.getAllByRole('heading', { level: 1 });
            expect(h1.length).toBeGreaterThanOrEqual(1);
        });
    });
});
