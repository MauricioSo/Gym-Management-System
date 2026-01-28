import React, { useState } from 'react';
import { User, Reservation, ClassSession, ReservationStatus, PaymentStatus } from '../types';
import { RESCHEDULE_HOURS_LIMIT } from '../constants';
import { Calendar, Clock, AlertTriangle, ChevronRight, RefreshCw, CreditCard } from 'lucide-react';

interface ClientDashboardProps {
  user: User | null;
  reservations: Reservation[];
  classes: ClassSession[];
  onReschedule: (resId: string, newClassId: number, oldClassId: number) => void;
  onNavigateBook: () => void;
  onProfileClick: () => void;
}

const ClientDashboard: React.FC<ClientDashboardProps> = ({ user, reservations, classes, onReschedule, onNavigateBook, onProfileClick }) => {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');
  const [rescheduleTarget, setRescheduleTarget] = useState<Reservation | null>(null);

  if (!user) return <div className="p-10 text-center text-white">Please log in.</div>;

  // Helper to get class info from reservation (handles both nested and flat structure)
  const getClassName = (r: Reservation) => r.className || r.class?.name || 'Unknown Class';
  const getClassDate = (r: Reservation) => {
    if (r.classDate) return r.classDate;
    if (r.class?.date) {
      const date = new Date(r.class.date);
      return date.toISOString().split('T')[0];
    }
    return '';
  };
  const getClassTime = (r: Reservation) => r.classTime || r.class?.time || '';

  // All reservations from API are already filtered for this user
  const myReservations = reservations
    .sort((a, b) => new Date(getClassDate(a)).getTime() - new Date(getClassDate(b)).getTime());

  const upcoming = myReservations.filter(r =>
    r.status === ReservationStatus.CONFIRMED && new Date(`${getClassDate(r)}T${getClassTime(r)}`) >= new Date()
  );

  const history = myReservations.filter(r =>
    new Date(`${getClassDate(r)}T${getClassTime(r)}`) < new Date() || r.status !== ReservationStatus.CONFIRMED
  );

  const canReschedule = (res: Reservation) => {
    const classDateTime = new Date(`${getClassDate(res)}T${getClassTime(res)}`);
    const now = new Date();
    const diffHours = (classDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    return diffHours >= RESCHEDULE_HOURS_LIMIT;
  };

  const handleRescheduleClick = (res: Reservation) => {
    if (canReschedule(res)) {
      setRescheduleTarget(res);
    } else {
      alert("Too late to reschedule (Less than 12 hours).");
    }
  };

  const executeReschedule = (newClass: ClassSession) => {
    if (rescheduleTarget) {
      onReschedule(rescheduleTarget.id, newClass.id, rescheduleTarget.classId);
      setRescheduleTarget(null);
      alert("Reschedule Successful!");
    }
  };

  // Filter available classes for reschedule (must be future, not same ID, same price or handle diff)
  const availableForReschedule = classes.filter(c =>
    c.id !== rescheduleTarget?.classId &&
    c.occupied < c.capacity &&
    new Date(`${c.date}T${c.time}`) > new Date()
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 bg-brand-green rounded-full flex items-center justify-center text-brand-darker font-bold text-2xl">
          {user.name.charAt(0)}
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">Welcome back, {user.name}</h1>
          <p className="text-gray-400">Manage your bookings and progress.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-700 mb-8">
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`px-6 py-3 font-medium text-sm transition-colors ${activeTab === 'upcoming' ? 'border-b-2 border-brand-green text-brand-green' : 'text-gray-400 hover:text-white'}`}
        >
          Upcoming Classes
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-6 py-3 font-medium text-sm transition-colors ${activeTab === 'history' ? 'border-b-2 border-brand-green text-brand-green' : 'text-gray-400 hover:text-white'}`}
        >
          History & Past
        </button>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {activeTab === 'upcoming' ? (
          upcoming.length > 0 ? (
            upcoming.map(res => (
              <div key={res.id} className="bg-brand-gray border border-gray-700 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex-grow">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-xl font-bold text-white">{getClassName(res)}</h3>
                    {res.paymentStatus === PaymentStatus.PARTIAL && (
                      <span className="bg-yellow-500/20 text-yellow-500 text-xs px-2 py-0.5 rounded border border-yellow-500/30 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Due: ${(res.totalPrice - res.amountPaid).toLocaleString('es-CL')}
                      </span>
                    )}
                  </div>
                  <div className="text-gray-400 flex items-center gap-4 text-sm">
                    <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {getClassDate(res)}</span>
                    <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {getClassTime(res)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                  {res.paymentStatus === PaymentStatus.PARTIAL && (
                    <button className="flex-1 md:flex-none px-4 py-2 border border-brand-green text-brand-green rounded-lg hover:bg-brand-green hover:text-brand-darker transition-colors text-sm font-bold flex items-center justify-center gap-2">
                      <CreditCard className="w-4 h-4" /> Pay Balance
                    </button>
                  )}
                  <button
                    onClick={() => handleRescheduleClick(res)}
                    className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-sm font-bold transition-colors ${canReschedule(res) ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-800 text-gray-500 cursor-not-allowed'}`}
                  >
                    Reschedule
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10 bg-brand-gray rounded-xl border border-gray-700 border-dashed">
              <p className="text-gray-400 mb-4">You have no upcoming classes.</p>
              <button onClick={onNavigateBook} className="bg-brand-green text-brand-darker px-6 py-2 rounded-lg font-bold hover:bg-green-500">Book a Class</button>
            </div>
          )
        ) : (
          history.map(res => (
            <div key={res.id} className="bg-brand-gray/50 border border-gray-800 rounded-xl p-6 flex justify-between items-center opacity-75">
              <div>
                <h3 className="text-lg font-bold text-gray-300">{getClassName(res)}</h3>
                <div className="text-gray-500 text-sm">{getClassDate(res)} at {getClassTime(res)}</div>
              </div>
              <div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${res.status === ReservationStatus.CANCELLED ? 'bg-red-900/50 text-red-400' : 'bg-gray-700 text-gray-400'}`}>
                  {res.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-brand-gray border border-gray-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl max-h-[80vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-white mb-4">Reschedule Class</h2>
            <p className="text-gray-400 text-sm mb-4">Select a new slot for <strong>{getClassName(rescheduleTarget)}</strong>. The payment will be transferred.</p>

            <div className="space-y-3">
              {availableForReschedule.map(cls => (
                <div key={cls.id} className="flex items-center justify-between p-3 border border-gray-700 rounded-lg hover:border-brand-green bg-brand-dark cursor-pointer group" onClick={() => executeReschedule(cls)}>
                  <div>
                    <div className="text-white font-bold group-hover:text-brand-green transition-colors">{cls.name}</div>
                    <div className="text-xs text-gray-400">{cls.date} @ {cls.time}</div>
                  </div>
                  <ChevronRight className="text-gray-600 group-hover:text-brand-green" />
                </div>
              ))}
              {availableForReschedule.length === 0 && <p className="text-gray-500">No available classes to switch to.</p>}
            </div>

            <button onClick={() => setRescheduleTarget(null)} className="mt-6 w-full py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientDashboard;