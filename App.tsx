import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import UserModal from './components/UserModal';
import Home from './pages/Home';
import Classes from './pages/Classes';
import ClientDashboard from './pages/ClientDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { UserRole, ClassSession, Reservation, User } from './types';
import { ApiService, isAuthenticated } from './api';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<string>('home');
  const [userRole, setUserRole] = useState<UserRole>(UserRole.GUEST);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Modal state
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userModalMode, setUserModalMode] = useState<'login' | 'register' | 'profile'>('login');
  const [userModalTargetRole, setUserModalTargetRole] = useState<UserRole>(UserRole.CLIENT);

  // Data state
  const [classes, setClasses] = useState<ClassSession[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);

  const loadData = useCallback(async () => {
    try {
      const [fetchedClasses, fetchedReservations] = await Promise.all([
        ApiService.getClasses(),
        // Use isAuthenticated() to check if we have a token - more reliable than checking currentUser
        // since the token is set immediately on login/register while state might be batched
        isAuthenticated() ? ApiService.getMyReservations() : Promise.resolve([])
      ]);
      setClasses(fetchedClasses);
      setReservations(fetchedReservations);
    } catch (error) {
      console.error("Failed to load data", error);
    }
  }, [currentUser]); // Still depend on currentUser to trigger reload when user changes

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Modal handlers
  const openLoginModal = () => {
    setUserModalMode('login');
    setUserModalTargetRole(UserRole.CLIENT);
    setIsUserModalOpen(true);
  };

  const openRegisterModal = () => {
    setUserModalMode('register');
    setIsUserModalOpen(true);
  };

  const openProfileModal = () => {
    setUserModalMode('profile');
    setIsUserModalOpen(true);
  };

  const closeModal = () => {
    setIsUserModalOpen(false);
  };

  // Authentication handlers
  const handleLogin = async (email: string, password: string, role?: UserRole): Promise<boolean> => {
    try {
      const targetRole = role || userModalTargetRole;
      const response = await ApiService.auth(targetRole, email, password);
      if (response.success && response.user) {
        setUserRole(response.user.role);
        setCurrentUser(response.user);
        setCurrentView(response.user.role === UserRole.ADMIN ? 'admin-dashboard' : 'client-dashboard');
        closeModal();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const handleRegister = async (
    name: string,
    email: string,
    password: string,
    rut?: string,
    phone?: string
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await ApiService.register(name, email, password, rut, phone);
      if (response.success && response.user) {
        setUserRole(UserRole.CLIENT);
        setCurrentUser(response.user);
        setCurrentView('client-dashboard');
        closeModal();
        return { success: true };
      }
      return { success: false, message: response.message };
    } catch (e) {
      console.error(e);
      return { success: false, message: 'An unexpected error occurred.' };
    }
  };

  const handleLogout = () => {
    setUserRole(UserRole.GUEST);
    setCurrentUser(null);
    setCurrentView('home');
    setReservations([]);
    ApiService.logout();
  };

  const handleUpdateProfile = async (data: { name?: string; phone?: string; rut?: string }): Promise<boolean> => {
    try {
      const updatedUser = await ApiService.updateUser(data);
      if (updatedUser) {
        setCurrentUser(updatedUser);
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const handleDeleteAccount = async (): Promise<boolean> => {
    try {
      const success = await ApiService.deleteUser();
      if (success) {
        handleLogout();
        closeModal();
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  // Class handlers
  const handleAddClass = async (newClass: ClassSession) => {
    setIsLoading(true);
    try {
      const created = await ApiService.createClass({
        name: newClass.name,
        discipline: newClass.discipline,
        date: newClass.date,
        time: newClass.time,
        duration: newClass.duration,
        capacity: newClass.capacity,
        price: newClass.price,
        coach: newClass.coach,
        image: newClass.image
      });
      if (created) {
        await loadData();
      }
    } catch (e) {
      console.error("Failed to add class:", e);
    } finally {
      setIsLoading(false);
    }
  };

  // Reservation handlers
  const handleCreateReservation = async (newReservation: Reservation) => {
    setIsLoading(true);
    try {
      // Use the API correctly: classId and amountPaid
      await ApiService.createReservation(newReservation.classId, newReservation.amountPaid);
      await loadData();
      // Navigate to dashboard after successful booking
      setCurrentView('client-dashboard');
    } catch (e) {
      throw e; // Re-throw to let Classes component handle it
    } finally {
      setIsLoading(false);
    }
  };

  const handleReschedule = async (oldResId: string, newClassId: number, _oldClassId: number) => {
    setIsLoading(true);
    try {
      await ApiService.rescheduleReservation(oldResId, newClassId);
      await loadData();
    } catch (e) {
      alert("Reschedule failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminUpdatePayment = async (resId: string) => {
    setIsLoading(true);
    try {
      // Find the reservation to get the remaining amount
      const reservation = reservations.find(r => r.id === resId);
      if (reservation) {
        const remainingAmount = reservation.totalPrice - reservation.amountPaid;
        await ApiService.updatePayment(resId, remainingAmount);
        await loadData();
      }
    } catch (e) {
      console.error("Failed to update payment:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return <Home onBookClick={() => setCurrentView('classes')} />;
      case 'classes':
        return (
          <Classes
            classes={classes}
            user={currentUser}
            role={userRole}
            onCreateReservation={handleCreateReservation}
            onLoginRequest={openLoginModal}
          />
        );
      case 'client-dashboard':
        return (
          <ClientDashboard
            user={currentUser}
            reservations={reservations}
            classes={classes}
            onReschedule={handleReschedule}
            onNavigateBook={() => setCurrentView('classes')}
            onProfileClick={openProfileModal}
          />
        );
      case 'admin-dashboard':
        return (
          <AdminDashboard
            reservations={reservations}
            classes={classes}
            onUpdatePayment={handleAdminUpdatePayment}
            onAddClass={handleAddClass}
          />
        );
      default:
        return <Home onBookClick={() => setCurrentView('classes')} />;
    }
  };

  return (
    <div className="min-h-screen bg-brand-darker flex flex-col font-sans text-gray-100">
      <Navbar
        currentRole={userRole}
        onNavigate={setCurrentView}
        onLogin={openLoginModal}
        onLogout={handleLogout}
        onProfile={openProfileModal}
        onRegister={openRegisterModal}
        currentView={currentView}
      />

      <main className="flex-grow relative">
        {renderView()}
        {isLoading && (
          <div className="fixed bottom-4 right-4 bg-brand-green text-brand-darker px-4 py-2 rounded-lg shadow-lg font-bold flex items-center gap-2 animate-pulse z-50">
            <div className="w-4 h-4 border-2 border-brand-darker border-t-transparent rounded-full animate-spin"></div>
            Saving to Server...
          </div>
        )}
      </main>

      <Footer />

      {/* User Modal - rendered at App level for proper auth flow */}
      <UserModal
        isOpen={isUserModalOpen}
        onClose={closeModal}
        mode={userModalMode}
        user={currentUser}
        targetRole={userModalTargetRole}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onUpdateProfile={handleUpdateProfile}
        onDeleteAccount={handleDeleteAccount}
      />
    </div>
  );
};

export default App;
