import { ClassSession, Reservation, User, UserRole } from './types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Store token in memory
let authToken: string | null = null;

// Check if user is authenticated (has a token)
export const isAuthenticated = () => authToken !== null;

// Helper function to make authenticated requests
const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  return response.json();
};

export const ApiService = {

  // --- AUTHENTICATION ---
  auth: async (role: UserRole, email?: string, password?: string): Promise<{ success: boolean; user?: User }> => {
    try {
      if (!email || !password) {
        return { success: false };
      }

      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        return { success: false };
      }

      const data = await response.json();
      authToken = data.access_token;

      // Get user info
      const user: User = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role as UserRole,
        phone: data.user.phone,
        rut: data.user.rut,
      };

      return { success: true, user };
    } catch (error) {
      console.error('Auth error:', error);
      return { success: false };
    }
  },

  register: async (name: string, email: string, password: string, rut?: string, phone?: string): Promise<{ success: boolean; user?: User; message?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, rut, phone }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Registration failed' }));
        // Handle NestJS validation errors which come as an array
        let errorMessage = 'Registration failed';
        if (error.message) {
          if (Array.isArray(error.message)) {
            errorMessage = error.message.join(', ');
          } else {
            errorMessage = error.message;
          }
        }
        return { success: false, message: errorMessage };
      }

      const data = await response.json();
      authToken = data.access_token;

      const user: User = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role as UserRole,
        phone: data.user.phone,
        rut: data.user.rut,
      };

      return { success: true, user };
    } catch (error) {
      console.error('Register error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  },

  logout: () => {
    authToken = null;
  },


  // --- CLASSES ---
  getClasses: async (): Promise<ClassSession[]> => {
    try {
      return await fetchWithAuth('/classes');
    } catch (error) {
      console.error('Error fetching classes:', error);
      return [];
    }
  },

  getClassById: async (id: number): Promise<ClassSession | null> => {
    try {
      return await fetchWithAuth(`/classes/${id}`);
    } catch (error) {
      console.error('Error fetching class:', error);
      return null;
    }
  },

  createClass: async (classData: Partial<ClassSession>): Promise<ClassSession | null> => {
    try {
      return await fetchWithAuth('/classes', {
        method: 'POST',
        body: JSON.stringify(classData),
      });
    } catch (error) {
      console.error('Error creating class:', error);
      return null;
    }
  },

  updateClass: async (id: number, updates: Partial<ClassSession>): Promise<ClassSession | null> => {
    try {
      return await fetchWithAuth(`/classes/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
    } catch (error) {
      console.error('Error updating class:', error);
      return null;
    }
  },

  deleteClass: async (id: number): Promise<boolean> => {
    try {
      await fetchWithAuth(`/classes/${id}`, {
        method: 'DELETE',
      });
      return true;
    } catch (error) {
      console.error('Error deleting class:', error);
      return false;
    }
  },

  // --- RESERVATIONS ---
  getReservations: async (): Promise<Reservation[]> => {
    try {
      return await fetchWithAuth('/reservations');
    } catch (error) {
      console.error('Error fetching reservations:', error);
      return [];
    }
  },

  getMyReservations: async (): Promise<Reservation[]> => {
    try {
      return await fetchWithAuth('/reservations/my-reservations');
    } catch (error) {
      console.error('Error fetching my reservations:', error);
      return [];
    }
  },

  createReservation: async (classId: number, amountPaid: number): Promise<Reservation | null> => {
    try {
      return await fetchWithAuth('/reservations', {
        method: 'POST',
        body: JSON.stringify({ classId, amountPaid }),
      });
    } catch (error) {
      console.error('Error creating reservation:', error);
      return null;
    }
  },

  updatePayment: async (reservationId: string, additionalPayment: number): Promise<Reservation | null> => {
    try {
      return await fetchWithAuth(`/reservations/${reservationId}/payment`, {
        method: 'PATCH',
        body: JSON.stringify({ additionalPayment }),
      });
    } catch (error) {
      console.error('Error updating payment:', error);
      return null;
    }
  },

  rescheduleReservation: async (reservationId: string, newClassId: number): Promise<Reservation | null> => {
    try {
      return await fetchWithAuth(`/reservations/${reservationId}/reschedule`, {
        method: 'PATCH',
        body: JSON.stringify({ newClassId }),
      });
    } catch (error) {
      console.error('Error rescheduling reservation:', error);
      return null;
    }
  },

  cancelReservation: async (reservationId: string): Promise<boolean> => {
    try {
      await fetchWithAuth(`/reservations/${reservationId}`, {
        method: 'DELETE',
      });
      return true;
    } catch (error) {
      console.error('Error canceling reservation:', error);
      return false;
    }
  },

  // --- STATISTICS (Admin only) ---
  getStatistics: async (): Promise<any> => {
    try {
      return await fetchWithAuth('/reservations/statistics');
    } catch (error) {
      console.error('Error fetching statistics:', error);
      return null;
    }
  },

  // --- USER MANAGEMENT ---
  getCurrentUser: async (): Promise<User | null> => {
    try {
      const user = await fetchWithAuth('/auth/me');
      return user;
    } catch (error) {
      console.error('Error fetching current user:', error);
      return null;
    }
  },

  updateUser: async (data: { name?: string; phone?: string; rut?: string }): Promise<User | null> => {
    try {
      return await fetchWithAuth('/users/me', {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
    } catch (error) {
      console.error('Error updating user:', error);
      return null;
    }
  },

  deleteUser: async (): Promise<boolean> => {
    try {
      await fetchWithAuth('/users/me', {
        method: 'DELETE',
      });
      return true;
    } catch (error) {
      console.error('Error deleting user:', error);
      return false;
    }
  },
};