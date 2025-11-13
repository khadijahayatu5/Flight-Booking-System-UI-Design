import { useState, useEffect } from 'react';
import { createClient } from './utils/supabase/client';
import { Toaster, toast } from 'sonner@2.0.3';
import { projectId, publicAnonKey } from './utils/supabase/info';

import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { AuthPage } from './components/AuthPage';
import { SearchResultsPage } from './components/SearchResultsPage';
import { BookingPage } from './components/BookingPage';
import { PaymentPage } from './components/PaymentPage';
import { ETicketPage } from './components/ETicketPage';
import { UserDashboard } from './components/UserDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { ContactPage } from './components/ContactPage';

const supabase = createClient();

type Page = 'home' | 'login' | 'signup' | 'search' | 'booking' | 'payment' | 'ticket' | 'dashboard' | 'admin' | 'contact';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [user, setUser] = useState<any>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [flights, setFlights] = useState<any[]>([]);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedFlight, setSelectedFlight] = useState<any>(null);
  const [bookingData, setBookingData] = useState<any>(null);
  const [currentBooking, setCurrentBooking] = useState<any>(null);
  const [userBookings, setUserBookings] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [adminData, setAdminData] = useState<any>({
    stats: {},
    flights: [],
    bookings: [],
    users: [],
  });
  const [loading, setLoading] = useState(true);

  const apiUrl = `https://${projectId}.supabase.co/functions/v1/make-server-3f8dd1c2`;

  // Check for existing session on mount
  useEffect(() => {
    checkSession();
    initializeApp();
  }, []);

  // Poll for notifications when user is logged in
  useEffect(() => {
    if (user && accessToken) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000); // Poll every 30 seconds
      return () => clearInterval(interval);
    }
  }, [user, accessToken]);

  const checkSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        setAccessToken(session.access_token);
        await fetchUserProfile(session.access_token);
      }
    } catch (error) {
      console.error('Session check error:', error);
    } finally {
      setLoading(false);
    }
  };

  const initializeApp = async () => {
    // Initialize sample data
    try {
      const response = await fetch(`${apiUrl}/init-sample-data`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });
      
      if (!response.ok) {
        console.error('Initialize app response not ok:', response.status);
      }
      
      fetchFlights();
    } catch (error) {
      console.error('Initialize app error:', error);
      // Still try to fetch flights even if initialization fails
      fetchFlights();
    }
  };

  const fetchUserProfile = async (token: string) => {
    try {
      const response = await fetch(`${apiUrl}/user/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.profile) {
        setUser(data.profile);
      }
    } catch (error) {
      console.error('Fetch user profile error:', error);
    }
  };

  const fetchFlights = async () => {
    try {
      const response = await fetch(`${apiUrl}/flights`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });
      const data = await response.json();
      setFlights(data.flights || []);
      setSearchResults(data.flights || []);
    } catch (error) {
      console.error('Fetch flights error:', error);
    }
  };

  const fetchNotifications = async () => {
    if (!accessToken) return;
    
    try {
      const response = await fetch(`${apiUrl}/notifications`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setNotifications(data.notifications || []);
    } catch (error) {
      // Silently fail for notifications - not critical
      console.log('Could not fetch notifications:', error instanceof Error ? error.message : 'Unknown error');
    }
  };

  const fetchUserBookings = async () => {
    if (!accessToken) return;
    
    try {
      const response = await fetch(`${apiUrl}/bookings`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      const data = await response.json();
      setUserBookings(data.bookings || []);
    } catch (error) {
      console.error('Fetch bookings error:', error);
    }
  };

  const fetchAdminData = async () => {
    if (!accessToken || user?.role !== 'admin') return;
    
    try {
      const [statsRes, flightsRes, bookingsRes, usersRes] = await Promise.all([
        fetch(`${apiUrl}/admin/stats`, {
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }),
        fetch(`${apiUrl}/flights`, {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        }),
        fetch(`${apiUrl}/admin/bookings`, {
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }),
        fetch(`${apiUrl}/admin/users`, {
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }),
      ]);

      const [stats, flightsData, bookings, users] = await Promise.all([
        statsRes.json(),
        flightsRes.json(),
        bookingsRes.json(),
        usersRes.json(),
      ]);

      setAdminData({
        stats: stats.stats || {},
        flights: flightsData.flights || [],
        bookings: bookings.bookings || [],
        users: users.users || [],
      });
    } catch (error) {
      console.error('Fetch admin data error:', error);
    }
  };

  const handleSignup = async (email: string, password: string, name?: string, role?: string) => {
    try {
      const response = await fetch(`${apiUrl}/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({ email, password, name, role }),
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      // Now sign in
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      setAccessToken(authData.session.access_token);
      await fetchUserProfile(authData.session.access_token);
      toast.success('Account created successfully!');
      setCurrentPage('home');
    } catch (error: any) {
      console.error('Signup error:', error);
      throw error;
    }
  };

  const handleLogin = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      setAccessToken(data.session.access_token);
      await fetchUserProfile(data.session.access_token);
      toast.success('Logged in successfully!');
      setCurrentPage('home');
    } catch (error: any) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setAccessToken(null);
    setUserBookings([]);
    setNotifications([]);
    setCurrentPage('home');
    toast.success('Logged out successfully');
  };

  const handleSearch = async (searchParams: any) => {
    try {
      const response = await fetch(`${apiUrl}/flights/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify(searchParams),
      });

      const data = await response.json();
      setSearchResults(data.flights || []);
      setCurrentPage('search');
    } catch (error) {
      console.error('Search flights error:', error);
      toast.error('Failed to search flights');
    }
  };

  const handleSelectFlight = (flight: any) => {
    if (!user) {
      toast.error('Please login to book a flight');
      setCurrentPage('login');
      return;
    }
    setSelectedFlight(flight);
    setCurrentPage('booking');
  };

  const handleConfirmBooking = (data: any) => {
    setBookingData(data);
    setCurrentPage('payment');
  };

  const handleConfirmPayment = async () => {
    try {
      const response = await fetch(`${apiUrl}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(bookingData),
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      setCurrentBooking(data.booking);
      toast.success('Payment successful! Booking confirmed.');
      
      // Refresh notifications and bookings
      fetchNotifications();
      fetchUserBookings();
      
      setCurrentPage('ticket');
    } catch (error: any) {
      console.error('Confirm payment error:', error);
      toast.error('Payment failed: ' + error.message);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      const response = await fetch(`${apiUrl}/bookings/${bookingId}/cancel`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      toast.success('Booking cancelled successfully');
      fetchUserBookings();
      fetchNotifications();
    } catch (error: any) {
      console.error('Cancel booking error:', error);
      toast.error('Failed to cancel booking: ' + error.message);
    }
  };

  const handleNotificationClick = async (notificationId: string) => {
    try {
      await fetch(`${apiUrl}/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      fetchNotifications();
    } catch (error) {
      console.error('Mark notification read error:', error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await fetch(`${apiUrl}/notifications/read-all`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      fetchNotifications();
      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Mark all read error:', error);
    }
  };

  const handleAddFlight = async (flightData: any) => {
    try {
      const response = await fetch(`${apiUrl}/flights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(flightData),
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      toast.success('Flight added successfully');
      fetchFlights();
      fetchAdminData();
    } catch (error: any) {
      console.error('Add flight error:', error);
      toast.error('Failed to add flight: ' + error.message);
    }
  };

  const handleUpdateFlight = async (id: string, flightData: any) => {
    try {
      const response = await fetch(`${apiUrl}/flights/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(flightData),
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      toast.success('Flight updated successfully');
      fetchFlights();
      fetchAdminData();
    } catch (error: any) {
      console.error('Update flight error:', error);
      toast.error('Failed to update flight: ' + error.message);
    }
  };

  const handleDeleteFlight = async (id: string) => {
    try {
      const response = await fetch(`${apiUrl}/flights/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      toast.success('Flight deleted successfully');
      fetchFlights();
      fetchAdminData();
    } catch (error: any) {
      console.error('Delete flight error:', error);
      toast.error('Failed to delete flight: ' + error.message);
    }
  };

  const handleNavigate = (page: Page) => {
    setCurrentPage(page);
    
    // Fetch data when navigating to certain pages
    if (page === 'dashboard' && user) {
      fetchUserBookings();
    } else if (page === 'admin' && user?.role === 'admin') {
      fetchAdminData();
    } else if (page === 'search') {
      setSearchResults(flights);
    }
  };

  const handleViewTicket = (booking: any) => {
    setCurrentBooking(booking);
    setCurrentPage('ticket');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Toaster position="top-right" richColors />
      
      <Header
        user={user}
        notifications={notifications}
        onLogout={handleLogout}
        onNavigate={handleNavigate}
        onNotificationClick={handleNotificationClick}
        onMarkAllRead={handleMarkAllRead}
      />

      {currentPage === 'home' && (
        <HomePage
          onSearch={handleSearch}
          onNavigate={handleNavigate}
        />
      )}

      {currentPage === 'login' && (
        <AuthPage
          mode="login"
          onAuth={handleLogin}
          onNavigate={handleNavigate}
        />
      )}

      {currentPage === 'signup' && (
        <AuthPage
          mode="signup"
          onAuth={handleSignup}
          onNavigate={handleNavigate}
        />
      )}

      {currentPage === 'search' && (
        <SearchResultsPage
          flights={searchResults}
          onSelectFlight={handleSelectFlight}
          onNavigate={handleNavigate}
        />
      )}

      {currentPage === 'booking' && selectedFlight && (
        <BookingPage
          flight={selectedFlight}
          onConfirmBooking={handleConfirmBooking}
          onNavigate={handleNavigate}
        />
      )}

      {currentPage === 'payment' && bookingData && (
        <PaymentPage
          bookingData={bookingData}
          onConfirmPayment={handleConfirmPayment}
        />
      )}

      {currentPage === 'ticket' && currentBooking && (
        <ETicketPage
          booking={currentBooking}
          onNavigate={handleNavigate}
        />
      )}

      {currentPage === 'dashboard' && user && user.role !== 'admin' && (
        <UserDashboard
          bookings={userBookings}
          user={user}
          onCancelBooking={handleCancelBooking}
          onViewTicket={handleViewTicket}
          onNavigate={handleNavigate}
        />
      )}

      {currentPage === 'admin' && user?.role === 'admin' && (
        <AdminDashboard
          stats={adminData.stats}
          flights={adminData.flights}
          bookings={adminData.bookings}
          users={adminData.users}
          onAddFlight={handleAddFlight}
          onUpdateFlight={handleUpdateFlight}
          onDeleteFlight={handleDeleteFlight}
        />
      )}

      {currentPage === 'contact' && (
        <ContactPage onNavigate={handleNavigate} />
      )}
    </div>
  );
}