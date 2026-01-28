import React from 'react';
import { MapPin, Phone, Mail, Instagram, Facebook } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-darker border-t border-brand-gray text-gray-400 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Brand Info */}
          <div>
             <h3 className="text-white text-lg font-bold mb-4">Núcleo Activo</h3>
             <p className="text-sm mb-4">"Your best version starts today."</p>
             <p className="text-xs text-gray-500">
               We are dedicated to forging elite fitness through functional training, discipline, and community.
             </p>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white text-lg font-bold mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="w-5 h-5 text-brand-green shrink-0" />
                <span>Av. Providencia 1234, Of 405<br/>Santiago, Chile</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-5 h-5 text-brand-green" />
                <span>+56 9 1234 5678</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-brand-green" />
                <span>contact@nucleoactivo.cl</span>
              </li>
            </ul>
          </div>

          {/* Map & Social */}
          <div>
             <h3 className="text-white text-lg font-bold mb-4">Find Us</h3>
             <div className="w-full h-32 bg-gray-800 rounded-lg flex items-center justify-center mb-4 relative overflow-hidden group">
               {/* Simulated Map */}
               <img src="https://picsum.photos/400/200?grayscale" alt="Map" className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-75 transition-opacity" />
               <span className="relative z-10 font-bold text-white bg-black/50 px-3 py-1 rounded">Google Maps View</span>
             </div>
             <div className="flex space-x-4">
               <a href="#" className="hover:text-brand-green transition-colors"><Instagram /></a>
               <a href="#" className="hover:text-brand-green transition-colors"><Facebook /></a>
             </div>
          </div>

        </div>
        <div className="mt-8 pt-8 border-t border-brand-gray text-center text-xs">
          © {new Date().getFullYear()} Núcleo Activo Gym. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;