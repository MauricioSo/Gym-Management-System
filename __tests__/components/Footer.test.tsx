import { describe, it, expect } from 'vitest';
import { render, screen } from '../test-utils';
import Footer from '../../components/Footer';

describe('Footer', () => {
    it('renders the brand name', () => {
        render(<Footer />);

        expect(screen.getByText('Núcleo Activo')).toBeInTheDocument();
    });

    it('renders the tagline', () => {
        render(<Footer />);

        expect(screen.getByText(/your best version starts today/i)).toBeInTheDocument();
    });

    it('renders contact information section', () => {
        render(<Footer />);

        expect(screen.getByText('Contact Us')).toBeInTheDocument();
        expect(screen.getByText(/av\. providencia/i)).toBeInTheDocument();
    });

    it('renders phone number', () => {
        render(<Footer />);

        expect(screen.getByText(/\+56 9 1234 5678/i)).toBeInTheDocument();
    });

    it('renders email address', () => {
        render(<Footer />);

        expect(screen.getByText(/contact@nucleoactivo\.cl/i)).toBeInTheDocument();
    });

    it('renders Find Us section', () => {
        render(<Footer />);

        expect(screen.getByText('Find Us')).toBeInTheDocument();
    });

    it('renders map placeholder', () => {
        render(<Footer />);

        expect(screen.getByText('Google Maps View')).toBeInTheDocument();
    });

    it('renders copyright notice', () => {
        render(<Footer />);

        expect(screen.getByText(/© 2026 núcleo activo/i)).toBeInTheDocument();
    });

    it('has proper semantic structure', () => {
        render(<Footer />);

        const footer = screen.getByRole('contentinfo');
        expect(footer).toBeInTheDocument();
    });
});
