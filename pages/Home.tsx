import React from 'react';
import { ArrowRight, CheckCircle, Star } from 'lucide-react';

interface HomeProps {
  onBookClick: () => void;
}

const Home: React.FC<HomeProps> = ({ onBookClick }) => {
  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://picsum.photos/1920/1080?grayscale" 
            alt="Gym background" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-darker via-brand-darker/80 to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 tracking-tight">
            FORGING <span className="text-brand-green">ELITE</span> FITNESS
          </h1>
          <p className="text-xl md:text-2xl text-gray-200 mb-10 max-w-2xl mx-auto">
            Join a community that pushes limits and breaks boundaries. Your journey starts here.
          </p>
          <button 
            onClick={onBookClick}
            className="bg-brand-green hover:bg-green-500 text-brand-darker font-bold py-4 px-8 rounded-lg text-lg transition-all transform hover:scale-105 flex items-center gap-2 mx-auto"
          >
            Start Training Now <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="py-20 bg-brand-dark">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">Why Choose Núcleo Activo?</h2>
            <div className="w-20 h-1 bg-brand-green mx-auto"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="bg-brand-gray p-8 rounded-xl border border-gray-700 hover:border-brand-green transition-colors">
              <div className="w-12 h-12 bg-brand-green/20 rounded-full flex items-center justify-center mb-6">
                <CheckCircle className="text-brand-green w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Expert Coaching</h3>
              <p className="text-gray-400">Certified trainers dedicated to your progress, safety, and technique in every single class.</p>
            </div>
            <div className="bg-brand-gray p-8 rounded-xl border border-gray-700 hover:border-brand-green transition-colors">
              <div className="w-12 h-12 bg-brand-green/20 rounded-full flex items-center justify-center mb-6">
                <CheckCircle className="text-brand-green w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Premium Facilities</h3>
              <p className="text-gray-400">Top-tier equipment for CrossFit, Olympic Lifting, and Yoga in the heart of Providencia.</p>
            </div>
            <div className="bg-brand-gray p-8 rounded-xl border border-gray-700 hover:border-brand-green transition-colors">
              <div className="w-12 h-12 bg-brand-green/20 rounded-full flex items-center justify-center mb-6">
                <CheckCircle className="text-brand-green w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Community</h3>
              <p className="text-gray-400">More than a gym, we are a family. Train with people who support and challenge you.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Classes */}
      <section className="py-20 bg-brand-darker">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-white mb-12">Our Disciplines</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="relative group overflow-hidden rounded-xl h-80">
                <img src="https://picsum.photos/600/800?grayscale" alt="Crossfit" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent flex items-end p-6">
                    <div>
                        <h3 className="text-2xl font-bold text-brand-green">CrossFit</h3>
                        <p className="text-white">High intensity functional movement.</p>
                    </div>
                </div>
            </div>
            <div className="relative group overflow-hidden rounded-xl h-80">
                <img src="https://picsum.photos/601/800?grayscale" alt="Yoga" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent flex items-end p-6">
                    <div>
                        <h3 className="text-2xl font-bold text-brand-green">Vinyasa Yoga</h3>
                        <p className="text-white">Balance, flexibility, and core strength.</p>
                    </div>
                </div>
            </div>
            <div className="relative group overflow-hidden rounded-xl h-80">
                <img src="https://picsum.photos/602/800?grayscale" alt="Lifting" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent flex items-end p-6">
                    <div>
                        <h3 className="text-2xl font-bold text-brand-green">Olympic Lifting</h3>
                        <p className="text-white">Technique and explosive power.</p>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-brand-gray border-y border-gray-800">
        <div className="max-w-4xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold text-white mb-12">What Our Athletes Say</h2>
            <div className="bg-brand-dark p-8 rounded-2xl shadow-xl relative">
                <div className="flex justify-center mb-4">
                    {[1,2,3,4,5].map(i => <Star key={i} className="text-yellow-500 fill-yellow-500 w-5 h-5" />)}
                </div>
                <p className="text-lg text-gray-300 italic mb-6">
                    "Since joining Núcleo Activo, I've not only improved my physical condition but found a group of friends who push me to be better every day. The coaches are top notch!"
                </p>
                <div className="font-bold text-white">- Valentina R., Member since 2022</div>
            </div>
        </div>
      </section>
    </div>
  );
};

export default Home;