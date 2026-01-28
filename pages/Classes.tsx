import React, { useState } from 'react';
import { ClassSession, User, UserRole, Reservation, PaymentStatus, ReservationStatus } from '../types';
import { MIN_DEPOSIT_PERCENTAGE } from '../constants';
import { Filter, Calendar as CalendarIcon, Clock, User as UserIcon, AlertCircle } from 'lucide-react';

interface ClassesProps {
    classes: ClassSession[];
    user: User | null;
    role: UserRole;
    // Updated prop type to return Promise
    onCreateReservation: (res: Reservation) => Promise<void>;
    onLoginRequest: () => void;
}

const Classes: React.FC<ClassesProps> = ({ classes, user, role, onCreateReservation, onLoginRequest }) => {
    const [filter, setFilter] = useState<string>('All');
    const [selectedClass, setSelectedClass] = useState<ClassSession | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [paymentType, setPaymentType] = useState<'full' | 'partial'>('full');
    const [isProcessing, setIsProcessing] = useState(false);

    // Filter uses uppercase to match database enum values
    const filteredClasses = classes.filter(c =>
        filter === 'All' || c.discipline.toUpperCase() === filter.toUpperCase()
    );

    const handleBookClick = (session: ClassSession) => {
        setSelectedClass(session);
        setShowModal(true);
    };

    const handleConfirmBooking = async () => {
        if (!selectedClass) return;
        if (!user) {
            setShowModal(false);
            onLoginRequest();
            return;
        }

        setIsProcessing(true);

        const amountToPay = paymentType === 'full'
            ? selectedClass.price
            : selectedClass.price * MIN_DEPOSIT_PERCENTAGE;

        const newRes: Reservation = {
            id: `R-TEMP`, // API will assign real ID
            userId: user.id,
            userName: user.name,
            classId: selectedClass.id,
            className: selectedClass.name,
            classDate: selectedClass.date,
            classTime: selectedClass.time,
            amountPaid: amountToPay,
            totalPrice: selectedClass.price,
            paymentStatus: paymentType === 'full' ? PaymentStatus.COMPLETE : PaymentStatus.PARTIAL,
            status: ReservationStatus.CONFIRMED,
            bookingDate: new Date().toISOString().split('T')[0]
        };

        try {
            await onCreateReservation(newRes);
            setShowModal(false);
            // User will be navigated to dashboard by App.tsx
        } catch (error) {
            console.error(error);
            alert("Booking failed. Please try again.");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-10">
            <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
                <h1 className="text-4xl font-bold text-white">Class Schedule</h1>

                {/* Filter */}
                <div className="flex items-center gap-2 bg-brand-gray p-1 rounded-lg border border-gray-700">
                    <Filter className="w-5 h-5 text-gray-400 ml-2" />
                    {['All', 'CrossFit', 'Yoga', 'Lifting', 'Boxing'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${filter === f ? 'bg-brand-green text-brand-darker' : 'text-gray-300 hover:text-white'}`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredClasses.map(cls => (
                    <div key={cls.id} className="bg-brand-gray border border-gray-700 rounded-xl overflow-hidden hover:border-brand-green transition-all shadow-lg flex flex-col">
                        <div className="h-40 overflow-hidden relative">
                            <img src={cls.image} alt={cls.name} className="w-full h-full object-cover" />
                            <div className="absolute top-2 right-2 bg-black/70 backdrop-blur text-white text-xs font-bold px-3 py-1 rounded-full">
                                ${cls.price.toLocaleString('es-CL')}
                            </div>
                            <div className="absolute bottom-2 left-2 bg-brand-green text-brand-darker text-xs font-bold px-2 py-1 rounded">
                                {cls.discipline}
                            </div>
                        </div>

                        <div className="p-5 flex-grow">
                            <h3 className="text-xl font-bold text-white mb-1">{cls.name}</h3>
                            <div className="text-gray-400 text-sm mb-4 flex items-center gap-2">
                                <UserIcon className="w-4 h-4" /> Coach {cls.coach}
                            </div>

                            <div className="space-y-2 text-sm text-gray-300">
                                <div className="flex items-center gap-2">
                                    <CalendarIcon className="w-4 h-4 text-brand-green" />
                                    <span>{cls.date}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-brand-green" />
                                    <span>{cls.time} ({cls.duration} min)</span>
                                </div>
                            </div>
                        </div>

                        <div className="p-5 border-t border-gray-700 bg-brand-dark/30">
                            <div className="flex justify-between items-center mb-3">
                                <span className="text-sm text-gray-400">Availability</span>
                                <span className={`text-sm font-bold ${cls.capacity - cls.occupied <= 3 ? 'text-red-400' : 'text-green-400'}`}>
                                    {cls.occupied >= cls.capacity ? 'SOLD OUT' : `${cls.capacity - cls.occupied} spots left`}
                                </span>
                            </div>

                            <button
                                onClick={() => handleBookClick(cls)}
                                disabled={cls.occupied >= cls.capacity}
                                className={`w-full py-2.5 rounded-lg font-bold text-center transition-all ${cls.occupied >= cls.capacity
                                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                                    : 'bg-brand-green hover:bg-green-500 text-brand-darker hover:shadow-[0_0_15px_rgba(0,220,130,0.4)]'
                                    }`}
                            >
                                {cls.occupied >= cls.capacity ? 'Full Class' : 'Book Spot'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredClasses.length === 0 && (
                <div className="text-center py-20 text-gray-500">
                    No classes found for this category.
                </div>
            )}

            {/* Booking Modal */}
            {showModal && selectedClass && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="bg-brand-gray border border-gray-700 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
                        <button
                            onClick={() => setShowModal(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-white"
                        >
                            ✕
                        </button>

                        <h2 className="text-2xl font-bold text-white mb-1">Confirm Booking</h2>
                        <p className="text-gray-400 text-sm mb-6">{selectedClass.name} - {selectedClass.date} @ {selectedClass.time}</p>

                        {!user && (
                            <div className="mb-6 p-4 bg-blue-900/30 border border-blue-800 rounded-lg flex gap-3">
                                <AlertCircle className="w-5 h-5 text-blue-400 shrink-0" />
                                <div className="text-sm text-blue-100">
                                    You are booking as a guest. <button onClick={() => { setShowModal(false); onLoginRequest() }} className="underline font-bold hover:text-white">Log in</button> to save to your history.
                                </div>
                            </div>
                        )}

                        <div className="space-y-4 mb-6">
                            <label className="block text-sm font-medium text-gray-300 mb-2">Select Payment Option:</label>

                            <div
                                onClick={() => setPaymentType('full')}
                                className={`p-4 rounded-lg border cursor-pointer transition-all flex justify-between items-center ${paymentType === 'full' ? 'bg-brand-green/10 border-brand-green' : 'bg-brand-dark border-gray-700 hover:border-gray-500'}`}
                            >
                                <div>
                                    <div className="font-bold text-white">Pay Full Amount</div>
                                    <div className="text-xs text-gray-400">No pending balance</div>
                                </div>
                                <div className="font-bold text-brand-green">${selectedClass.price.toLocaleString('es-CL')}</div>
                            </div>

                            <div
                                onClick={() => setPaymentType('partial')}
                                className={`p-4 rounded-lg border cursor-pointer transition-all flex justify-between items-center ${paymentType === 'partial' ? 'bg-brand-green/10 border-brand-green' : 'bg-brand-dark border-gray-700 hover:border-gray-500'}`}
                            >
                                <div>
                                    <div className="font-bold text-white">Pay Deposit (30%)</div>
                                    <div className="text-xs text-yellow-500">
                                        Debt: ${(selectedClass.price * (1 - MIN_DEPOSIT_PERCENTAGE)).toLocaleString('es-CL')}
                                    </div>
                                </div>
                                <div className="font-bold text-white">${(selectedClass.price * MIN_DEPOSIT_PERCENTAGE).toLocaleString('es-CL')}</div>
                            </div>
                        </div>

                        <div className="bg-brand-darker p-4 rounded-lg mb-6 text-sm text-gray-400">
                            <div className="flex justify-between mb-1">
                                <span>Total</span>
                                <span>${selectedClass.price.toLocaleString('es-CL')}</span>
                            </div>
                            <div className="flex justify-between font-bold text-white border-t border-gray-700 pt-2 mt-2">
                                <span>Pay Today</span>
                                <span className="text-brand-green">
                                    ${(paymentType === 'full' ? selectedClass.price : selectedClass.price * MIN_DEPOSIT_PERCENTAGE).toLocaleString('es-CL')}
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={handleConfirmBooking}
                            disabled={isProcessing}
                            className="w-full bg-brand-green hover:bg-green-500 text-brand-darker font-bold py-3 rounded-lg transition-colors flex justify-center items-center"
                        >
                            {isProcessing ? (
                                <span className="w-5 h-5 border-2 border-brand-darker border-t-transparent rounded-full animate-spin"></span>
                            ) : (
                                "Proceed to Payment (Webpay)"
                            )}
                        </button>
                        <div className="text-center mt-3 text-xs text-gray-500">
                            Secure payment processed by Webpay Plus
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Classes;