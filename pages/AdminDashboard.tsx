import React, { useState } from 'react';
import { Reservation, ClassSession, KPI, PaymentStatus, ReservationStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, DollarSign, CalendarCheck, TrendingUp, Search, Plus, X } from 'lucide-react';

interface AdminDashboardProps {
  reservations: Reservation[];
  classes: ClassSession[];
  onUpdatePayment: (resId: string) => void;
  onAddClass: (newClass: ClassSession) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ reservations, classes, onUpdatePayment, onAddClass }) => {
  
  // State for Add Class Modal
  const [isAddClassModalOpen, setIsAddClassModalOpen] = useState(false);
  const [newClassForm, setNewClassForm] = useState({
    name: '',
    discipline: 'CrossFit' as const,
    date: '',
    time: '',
    capacity: 12,
    price: 8000,
    coach: '',
    duration: 60
  });

  // KPI Calculation
  const totalRevenue = reservations.reduce((sum, r) => sum + r.amountPaid, 0);
  const totalProjected = reservations.reduce((sum, r) => sum + (r.totalPrice - r.amountPaid), 0);
  const totalOccupancy = classes.reduce((sum, c) => sum + c.occupied, 0);
  const totalCapacity = classes.reduce((sum, c) => sum + c.capacity, 0);
  const occupancyRate = totalCapacity > 0 ? Math.round((totalOccupancy / totalCapacity) * 100) : 0;

  // Chart Data Preparation (Reservations by Day)
  const chartData = classes.map(c => ({
    name: `${c.date.slice(5)} ${c.time}`,
    bookings: c.occupied,
    capacity: c.capacity
  }));

  const todaysDate = "2023-10-25"; // Fixed for demo view
  const todaysClasses = classes.filter(c => c.date === todaysDate);
  const todaysReservations = reservations.filter(r => r.classDate === todaysDate && r.status === ReservationStatus.CONFIRMED);

  const handleAddClassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newSession: ClassSession = {
      id: Date.now(),
      name: newClassForm.name,
      discipline: newClassForm.discipline as any,
      date: newClassForm.date,
      time: newClassForm.time,
      duration: Number(newClassForm.duration),
      capacity: Number(newClassForm.capacity),
      occupied: 0,
      price: Number(newClassForm.price),
      coach: newClassForm.coach,
      image: `https://picsum.photos/400/300?random=${Date.now()}`
    };
    onAddClass(newSession);
    setIsAddClassModalOpen(false);
    // Reset form
    setNewClassForm({
      name: '',
      discipline: 'CrossFit',
      date: '',
      time: '',
      capacity: 12,
      price: 8000,
      coach: '',
      duration: 60
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-8">Admin Dashboard</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-brand-gray border border-gray-700 p-6 rounded-xl">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-green-900/30 rounded-lg text-green-400"><DollarSign className="w-5 h-5" /></div>
                <span className="text-gray-400 text-sm">Monthly Revenue</span>
            </div>
            <div className="text-2xl font-bold text-white">${totalRevenue.toLocaleString('es-CL')}</div>
        </div>
        
        <div className="bg-brand-gray border border-gray-700 p-6 rounded-xl">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-yellow-900/30 rounded-lg text-yellow-400"><TrendingUp className="w-5 h-5" /></div>
                <span className="text-gray-400 text-sm">Pending Collection</span>
            </div>
            <div className="text-2xl font-bold text-white">${totalProjected.toLocaleString('es-CL')}</div>
        </div>

        <div className="bg-brand-gray border border-gray-700 p-6 rounded-xl">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-900/30 rounded-lg text-blue-400"><Users className="w-5 h-5" /></div>
                <span className="text-gray-400 text-sm">Occupancy Rate</span>
            </div>
            <div className="text-2xl font-bold text-white">{occupancyRate}%</div>
        </div>

        <div className="bg-brand-gray border border-gray-700 p-6 rounded-xl">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-purple-900/30 rounded-lg text-purple-400"><CalendarCheck className="w-5 h-5" /></div>
                <span className="text-gray-400 text-sm">Total Bookings</span>
            </div>
            <div className="text-2xl font-bold text-white">{reservations.length}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Chart Section */}
        <div className="lg:col-span-2 bg-brand-gray border border-gray-700 p-6 rounded-xl">
            <h3 className="text-xl font-bold text-white mb-6">Weekly Booking Volume</h3>
            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} tickMargin={10} />
                        <YAxis stroke="#9ca3af" fontSize={12} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                            itemStyle={{ color: '#00dc82' }}
                        />
                        <Bar dataKey="bookings" fill="#00dc82" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Operational List: Today's Attendees */}
        <div className="bg-brand-gray border border-gray-700 p-6 rounded-xl flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white">Today's Operations</h3>
                <span className="text-xs bg-brand-green text-brand-darker px-2 py-1 rounded font-bold">{todaysDate}</span>
            </div>

            <div className="flex-grow overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                {todaysReservations.length === 0 && <p className="text-gray-500 text-sm">No bookings for today.</p>}
                
                {todaysReservations.map(res => (
                    <div key={res.id} className="p-3 bg-brand-dark rounded-lg border border-gray-700 flex justify-between items-center">
                        <div>
                            <div className="font-bold text-sm text-white">{res.userName}</div>
                            <div className="text-xs text-gray-400">{res.className} - {res.classTime}</div>
                        </div>
                        <div className="text-right">
                             {res.paymentStatus === PaymentStatus.COMPLETE ? (
                                 <span className="text-xs text-green-400 font-bold bg-green-900/20 px-2 py-1 rounded">PAID</span>
                             ) : (
                                 <button 
                                    onClick={() => onUpdatePayment(res.id)}
                                    className="text-xs bg-yellow-600 hover:bg-yellow-500 text-white px-2 py-1 rounded font-bold transition-colors"
                                 >
                                    Collect ${res.totalPrice - res.amountPaid}
                                 </button>
                             )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>
      
      {/* Product Management */}
      <div className="mt-10 bg-brand-gray border border-gray-700 p-6 rounded-xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white">Class Inventory</h3>
            <button 
              onClick={() => setIsAddClassModalOpen(true)}
              className="bg-brand-green text-brand-darker px-4 py-2 rounded-lg font-bold text-sm hover:bg-green-500 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add New Class
            </button>
          </div>
          <div className="overflow-x-auto">
             <table className="w-full text-left text-sm text-gray-400">
                <thead className="text-gray-200 bg-gray-800 uppercase text-xs">
                    <tr>
                        <th className="px-4 py-3">Class Name</th>
                        <th className="px-4 py-3">Schedule</th>
                        <th className="px-4 py-3">Coach</th>
                        <th className="px-4 py-3 text-center">Capacity</th>
                        <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                </thead>
                <tbody>
                    {classes.map(c => (
                        <tr key={c.id} className="border-b border-gray-700 hover:bg-gray-800/50">
                            <td className="px-4 py-3 font-medium text-white">{c.name}</td>
                            <td className="px-4 py-3">{c.date} @ {c.time}</td>
                            <td className="px-4 py-3">{c.coach}</td>
                            <td className="px-4 py-3 text-center">
                                <span className={c.occupied >= c.capacity ? "text-red-400" : "text-green-400"}>
                                    {c.occupied}/{c.capacity}
                                </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                                <button className="text-blue-400 hover:underline mr-3">Edit</button>
                                <button className="text-gray-500 hover:text-white">Clone</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
             </table>
          </div>
      </div>

      {/* Add Class Modal */}
      {isAddClassModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
           <div className="bg-brand-gray border border-gray-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
              <button 
                onClick={() => setIsAddClassModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-bold text-white mb-6">Create New Class</h2>
              
              <form onSubmit={handleAddClassSubmit} className="space-y-4">
                <div>
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Class Name</label>
                   <input type="text" required value={newClassForm.name} onChange={e => setNewClassForm({...newClassForm, name: e.target.value})} className="w-full bg-brand-dark border border-gray-700 rounded p-2 text-white" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                   <div>
                     <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Discipline</label>
                     <select value={newClassForm.discipline} onChange={e => setNewClassForm({...newClassForm, discipline: e.target.value as any})} className="w-full bg-brand-dark border border-gray-700 rounded p-2 text-white">
                        <option value="CrossFit">CrossFit</option>
                        <option value="Yoga">Yoga</option>
                        <option value="Lifting">Lifting</option>
                        <option value="Boxing">Boxing</option>
                     </select>
                   </div>
                   <div>
                     <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Coach</label>
                     <input type="text" required value={newClassForm.coach} onChange={e => setNewClassForm({...newClassForm, coach: e.target.value})} className="w-full bg-brand-dark border border-gray-700 rounded p-2 text-white" />
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div>
                     <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Date</label>
                     <input type="date" required value={newClassForm.date} onChange={e => setNewClassForm({...newClassForm, date: e.target.value})} className="w-full bg-brand-dark border border-gray-700 rounded p-2 text-white" />
                   </div>
                   <div>
                     <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Time</label>
                     <input type="time" required value={newClassForm.time} onChange={e => setNewClassForm({...newClassForm, time: e.target.value})} className="w-full bg-brand-dark border border-gray-700 rounded p-2 text-white" />
                   </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                   <div>
                     <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Capacity</label>
                     <input type="number" required value={newClassForm.capacity} onChange={e => setNewClassForm({...newClassForm, capacity: Number(e.target.value)})} className="w-full bg-brand-dark border border-gray-700 rounded p-2 text-white" />
                   </div>
                   <div>
                     <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Price (CLP)</label>
                     <input type="number" required value={newClassForm.price} onChange={e => setNewClassForm({...newClassForm, price: Number(e.target.value)})} className="w-full bg-brand-dark border border-gray-700 rounded p-2 text-white" />
                   </div>
                   <div>
                     <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Duration (min)</label>
                     <input type="number" required value={newClassForm.duration} onChange={e => setNewClassForm({...newClassForm, duration: Number(e.target.value)})} className="w-full bg-brand-dark border border-gray-700 rounded p-2 text-white" />
                   </div>
                </div>

                <button type="submit" className="w-full bg-brand-green text-brand-darker font-bold py-3 rounded mt-4 hover:bg-green-500 transition-colors">
                  Create Class
                </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;