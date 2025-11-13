import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// ===================
// AUTH ROUTES
// ===================

// Sign up
app.post('/make-server-3f8dd1c2/signup', async (c) => {
  try {
    const { email, password, name, role = 'user' } = await c.req.json();

    if (!email || !password || !name) {
      return c.json({ error: 'Email, password, and name are required' }, 400);
    }

    // Only cityboy090600@gmail.com can be admin, all others are passengers
    const userRole = email.toLowerCase() === 'cityboy090600@gmail.com' ? 'admin' : 'user';

    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role: userRole },
      email_confirm: true, // Auto-confirm since email server isn't configured
    });

    if (error) {
      console.log(`Signup error: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    // Store user profile
    await kv.set(`user:${data.user.id}`, {
      id: data.user.id,
      email,
      name,
      role: userRole,
      createdAt: new Date().toISOString(),
    });

    return c.json({ user: data.user });
  } catch (error) {
    console.log(`Signup exception: ${error.message}`);
    return c.json({ error: 'Failed to create user' }, 500);
  }
});

// ===================
// FLIGHT ROUTES
// ===================

// Get all flights
app.get('/make-server-3f8dd1c2/flights', async (c) => {
  try {
    const flights = await kv.getByPrefix('flight:');
    return c.json({ flights: flights || [] });
  } catch (error) {
    console.log(`Get flights error: ${error.message}`);
    return c.json({ error: 'Failed to fetch flights' }, 500);
  }
});

// Search flights
app.post('/make-server-3f8dd1c2/flights/search', async (c) => {
  try {
    const { from, to, date, flightClass } = await c.req.json();
    const allFlights = await kv.getByPrefix('flight:');
    
    let filtered = allFlights || [];
    
    if (from) {
      filtered = filtered.filter(f => 
        f.from.toLowerCase().includes(from.toLowerCase())
      );
    }
    if (to) {
      filtered = filtered.filter(f => 
        f.to.toLowerCase().includes(to.toLowerCase())
      );
    }
    if (date) {
      filtered = filtered.filter(f => 
        f.departureDate.startsWith(date)
      );
    }
    if (flightClass) {
      filtered = filtered.filter(f => 
        f.availableClasses.includes(flightClass)
      );
    }
    
    return c.json({ flights: filtered });
  } catch (error) {
    console.log(`Search flights error: ${error.message}`);
    return c.json({ error: 'Failed to search flights' }, 500);
  }
});

// Get single flight
app.get('/make-server-3f8dd1c2/flights/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const flight = await kv.get(`flight:${id}`);
    
    if (!flight) {
      return c.json({ error: 'Flight not found' }, 404);
    }
    
    return c.json({ flight });
  } catch (error) {
    console.log(`Get flight error: ${error.message}`);
    return c.json({ error: 'Failed to fetch flight' }, 500);
  }
});

// Create flight (admin only)
app.post('/make-server-3f8dd1c2/flights', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile?.role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403);
    }
    
    const flightData = await c.req.json();
    const flightId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const flight = {
      id: flightId,
      ...flightData,
      createdAt: new Date().toISOString(),
    };
    
    await kv.set(`flight:${flightId}`, flight);
    
    return c.json({ flight });
  } catch (error) {
    console.log(`Create flight error: ${error.message}`);
    return c.json({ error: 'Failed to create flight' }, 500);
  }
});

// Update flight (admin only)
app.put('/make-server-3f8dd1c2/flights/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile?.role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403);
    }
    
    const id = c.req.param('id');
    const updates = await c.req.json();
    const existing = await kv.get(`flight:${id}`);
    
    if (!existing) {
      return c.json({ error: 'Flight not found' }, 404);
    }
    
    const flight = { ...existing, ...updates, updatedAt: new Date().toISOString() };
    await kv.set(`flight:${id}`, flight);
    
    return c.json({ flight });
  } catch (error) {
    console.log(`Update flight error: ${error.message}`);
    return c.json({ error: 'Failed to update flight' }, 500);
  }
});

// Delete flight (admin only)
app.delete('/make-server-3f8dd1c2/flights/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile?.role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403);
    }
    
    const id = c.req.param('id');
    await kv.del(`flight:${id}`);
    
    return c.json({ success: true });
  } catch (error) {
    console.log(`Delete flight error: ${error.message}`);
    return c.json({ error: 'Failed to delete flight' }, 500);
  }
});

// ===================
// BOOKING ROUTES
// ===================

// Create booking
app.post('/make-server-3f8dd1c2/bookings', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const bookingData = await c.req.json();
    const bookingId = `BK${Date.now()}`;
    
    const booking = {
      id: bookingId,
      userId: user.id,
      ...bookingData,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    
    await kv.set(`booking:${bookingId}`, booking);
    
    // Create notification for user
    const notificationId = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    await kv.set(`notification:${user.id}:${notificationId}`, {
      id: notificationId,
      userId: user.id,
      type: 'booking_confirmed',
      title: 'Booking Confirmed',
      message: `Your flight booking ${bookingId} has been confirmed!`,
      read: false,
      createdAt: new Date().toISOString(),
    });
    
    // Get user profile for email
    const userProfile = await kv.get(`user:${user.id}`);
    
    // Send email notification with e-ticket
    try {
      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: white; padding: 30px; border: 1px solid #e5e7eb; }
            .ticket { background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .route { display: flex; justify-content: space-between; align-items: center; margin: 20px 0; }
            .footer { background: #f3f4f6; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; font-size: 12px; color: #6b7280; }
            .btn { background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 10px 0; }
            table { width: 100%; }
            td { padding: 8px 0; }
            .label { color: #6b7280; font-size: 14px; }
            .value { font-weight: bold; font-size: 16px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✈️ E-Ticket Confirmation</h1>
              <p>Your booking has been confirmed!</p>
            </div>
            
            <div class="content">
              <h2>Dear ${booking.passengerName},</h2>
              <p>Thank you for booking with SkyBooker! Your flight has been successfully confirmed.</p>
              
              <div class="ticket">
                <h3>📋 Booking Details</h3>
                <table>
                  <tr>
                    <td class="label">Booking ID:</td>
                    <td class="value">${bookingId}</td>
                  </tr>
                  <tr>
                    <td class="label">Flight:</td>
                    <td class="value">${booking.airline} ${booking.flightNumber}</td>
                  </tr>
                  <tr>
                    <td class="label">Route:</td>
                    <td class="value">${booking.route}</td>
                  </tr>
                  <tr>
                    <td class="label">Departure:</td>
                    <td class="value">${booking.departureDate} at ${booking.departureTime}</td>
                  </tr>
                  <tr>
                    <td class="label">Class:</td>
                    <td class="value">${booking.seatClass}</td>
                  </tr>
                  <tr>
                    <td class="label">Total Paid:</td>
                    <td class="value" style="color: #16a34a;">₦${booking.totalPrice?.toLocaleString()}</td>
                  </tr>
                </table>
              </div>
              
              <h3>✅ Important Information</h3>
              <ul>
                <li>Please arrive at the airport at least 2 hours before departure</li>
                <li>Bring a valid ID and this e-ticket for check-in</li>
                <li>Check baggage allowance and restrictions before packing</li>
              </ul>
              
              <p style="text-align: center; margin: 30px 0;">
                <strong>Booking Reference: ${bookingId}</strong>
              </p>
            </div>
            
            <div class="footer">
              <p>© 2025 SkyBooker. All rights reserved.</p>
              <p>This is an automated email. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `;
      
      console.log(`📧 E-ticket email would be sent to ${booking.email}`);
      console.log(`Email content prepared for booking ${bookingId}`);
      // In production, integrate with an email service like SendGrid, Resend, or AWS SES
      // Example: await sendEmail({ to: booking.email, subject: 'Your Flight E-Ticket', html: emailHtml });
    } catch (emailError) {
      console.log(`Email sending error: ${emailError.message}`);
      // Don't fail the booking if email fails
    }
    
    return c.json({ booking });
  } catch (error) {
    console.log(`Create booking error: ${error.message}`);
    return c.json({ error: 'Failed to create booking' }, 500);
  }
});

// Get user bookings
app.get('/make-server-3f8dd1c2/bookings', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const allBookings = await kv.getByPrefix('booking:');
    const userBookings = (allBookings || []).filter(b => b.userId === user.id);
    
    return c.json({ bookings: userBookings });
  } catch (error) {
    console.log(`Get bookings error: ${error.message}`);
    return c.json({ error: 'Failed to fetch bookings' }, 500);
  }
});

// Get all bookings (admin only)
app.get('/make-server-3f8dd1c2/admin/bookings', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile?.role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403);
    }
    
    const allBookings = await kv.getByPrefix('booking:');
    return c.json({ bookings: allBookings || [] });
  } catch (error) {
    console.log(`Get all bookings error: ${error.message}`);
    return c.json({ error: 'Failed to fetch bookings' }, 500);
  }
});

// Cancel booking
app.put('/make-server-3f8dd1c2/bookings/:id/cancel', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const id = c.req.param('id');
    const booking = await kv.get(`booking:${id}`);
    
    if (!booking) {
      return c.json({ error: 'Booking not found' }, 404);
    }
    
    if (booking.userId !== user.id) {
      return c.json({ error: 'Unauthorized to cancel this booking' }, 403);
    }
    
    booking.status = 'cancelled';
    booking.cancelledAt = new Date().toISOString();
    await kv.set(`booking:${id}`, booking);
    
    // Create notification
    const notificationId = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    await kv.set(`notification:${user.id}:${notificationId}`, {
      id: notificationId,
      userId: user.id,
      type: 'booking_cancelled',
      title: 'Booking Cancelled',
      message: `Your booking ${id} has been cancelled.`,
      read: false,
      createdAt: new Date().toISOString(),
    });
    
    return c.json({ booking });
  } catch (error) {
    console.log(`Cancel booking error: ${error.message}`);
    return c.json({ error: 'Failed to cancel booking' }, 500);
  }
});

// ===================
// NOTIFICATION ROUTES
// ===================

// Get user notifications
app.get('/make-server-3f8dd1c2/notifications', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const notifications = await kv.getByPrefix(`notification:${user.id}:`);
    const sorted = (notifications || []).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    return c.json({ notifications: sorted });
  } catch (error) {
    console.log(`Get notifications error: ${error.message}`);
    return c.json({ error: 'Failed to fetch notifications' }, 500);
  }
});

// Mark notification as read
app.put('/make-server-3f8dd1c2/notifications/:id/read', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const id = c.req.param('id');
    const notification = await kv.get(`notification:${user.id}:${id}`);
    
    if (!notification) {
      return c.json({ error: 'Notification not found' }, 404);
    }
    
    notification.read = true;
    await kv.set(`notification:${user.id}:${id}`, notification);
    
    return c.json({ notification });
  } catch (error) {
    console.log(`Mark notification read error: ${error.message}`);
    return c.json({ error: 'Failed to update notification' }, 500);
  }
});

// Mark all notifications as read
app.put('/make-server-3f8dd1c2/notifications/read-all', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const notifications = await kv.getByPrefix(`notification:${user.id}:`);
    
    for (const notif of notifications || []) {
      notif.read = true;
      await kv.set(`notification:${user.id}:${notif.id}`, notif);
    }
    
    return c.json({ success: true });
  } catch (error) {
    console.log(`Mark all notifications read error: ${error.message}`);
    return c.json({ error: 'Failed to update notifications' }, 500);
  }
});

// ===================
// USER ROUTES
// ===================

// Get current user profile
app.get('/make-server-3f8dd1c2/user/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const profile = await kv.get(`user:${user.id}`);
    return c.json({ profile });
  } catch (error) {
    console.log(`Get user profile error: ${error.message}`);
    return c.json({ error: 'Failed to fetch profile' }, 500);
  }
});

// Get all users (admin only)
app.get('/make-server-3f8dd1c2/admin/users', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile?.role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403);
    }
    
    const users = await kv.getByPrefix('user:');
    return c.json({ users: users || [] });
  } catch (error) {
    console.log(`Get all users error: ${error.message}`);
    return c.json({ error: 'Failed to fetch users' }, 500);
  }
});

// Get dashboard stats (admin only)
app.get('/make-server-3f8dd1c2/admin/stats', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile?.role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403);
    }
    
    const flights = await kv.getByPrefix('flight:');
    const users = await kv.getByPrefix('user:');
    const bookings = await kv.getByPrefix('booking:');
    
    const revenue = (bookings || []).reduce((sum, b) => sum + (b.totalPrice || 0), 0);
    
    return c.json({
      stats: {
        totalFlights: flights?.length || 0,
        activeUsers: users?.length || 0,
        totalBookings: bookings?.length || 0,
        revenue: revenue,
      }
    });
  } catch (error) {
    console.log(`Get stats error: ${error.message}`);
    return c.json({ error: 'Failed to fetch stats' }, 500);
  }
});

// Initialize with sample data
app.post('/make-server-3f8dd1c2/init-sample-data', async (c) => {
  try {
    const sampleFlights = [
      // Lagos to Abuja
      {
        id: 'FL001',
        airline: 'Air Peace',
        flightNumber: 'P4-7101',
        from: 'Lagos (LOS)',
        to: 'Abuja (ABV)',
        departureDate: '2025-11-20',
        departureTime: '06:30 AM',
        arrivalDate: '2025-11-20',
        arrivalTime: '07:45 AM',
        duration: '1h 15m',
        price: 45000,
        availableSeats: 120,
        availableClasses: ['Economy', 'Business'],
        layovers: 0,
        aircraft: 'Boeing 737',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'FL002',
        airline: 'Arik Air',
        flightNumber: 'W3-303',
        from: 'Lagos (LOS)',
        to: 'Abuja (ABV)',
        departureDate: '2025-11-20',
        departureTime: '09:00 AM',
        arrivalDate: '2025-11-20',
        arrivalTime: '10:15 AM',
        duration: '1h 15m',
        price: 48000,
        availableSeats: 95,
        availableClasses: ['Economy', 'Business'],
        layovers: 0,
        aircraft: 'Airbus A320',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'FL003',
        airline: 'Dana Air',
        flightNumber: 'DA-121',
        from: 'Lagos (LOS)',
        to: 'Abuja (ABV)',
        departureDate: '2025-11-20',
        departureTime: '12:30 PM',
        arrivalDate: '2025-11-20',
        arrivalTime: '01:45 PM',
        duration: '1h 15m',
        price: 42000,
        availableSeats: 110,
        availableClasses: ['Economy'],
        layovers: 0,
        aircraft: 'Boeing 737',
        createdAt: new Date().toISOString(),
      },
      // Abuja to Lagos
      {
        id: 'FL004',
        airline: 'Ibom Air',
        flightNumber: 'IB-206',
        from: 'Abuja (ABV)',
        to: 'Lagos (LOS)',
        departureDate: '2025-11-20',
        departureTime: '07:30 AM',
        arrivalDate: '2025-11-20',
        arrivalTime: '08:45 AM',
        duration: '1h 15m',
        price: 46000,
        availableSeats: 100,
        availableClasses: ['Economy', 'Business'],
        layovers: 0,
        aircraft: 'Bombardier CRJ900',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'FL005',
        airline: 'Air Peace',
        flightNumber: 'P4-7102',
        from: 'Abuja (ABV)',
        to: 'Lagos (LOS)',
        departureDate: '2025-11-20',
        departureTime: '03:00 PM',
        arrivalDate: '2025-11-20',
        arrivalTime: '04:15 PM',
        duration: '1h 15m',
        price: 45000,
        availableSeats: 130,
        availableClasses: ['Economy', 'Business'],
        layovers: 0,
        aircraft: 'Boeing 737',
        createdAt: new Date().toISOString(),
      },
      // Lagos to Port Harcourt
      {
        id: 'FL006',
        airline: 'Arik Air',
        flightNumber: 'W3-401',
        from: 'Lagos (LOS)',
        to: 'Port Harcourt (PHC)',
        departureDate: '2025-11-21',
        departureTime: '08:00 AM',
        arrivalDate: '2025-11-21',
        arrivalTime: '09:10 AM',
        duration: '1h 10m',
        price: 40000,
        availableSeats: 85,
        availableClasses: ['Economy', 'Business'],
        layovers: 0,
        aircraft: 'Airbus A320',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'FL007',
        airline: 'Air Peace',
        flightNumber: 'P4-7201',
        from: 'Lagos (LOS)',
        to: 'Port Harcourt (PHC)',
        departureDate: '2025-11-21',
        departureTime: '11:30 AM',
        arrivalDate: '2025-11-21',
        arrivalTime: '12:40 PM',
        duration: '1h 10m',
        price: 38000,
        availableSeats: 115,
        availableClasses: ['Economy', 'Business'],
        layovers: 0,
        aircraft: 'Boeing 737',
        createdAt: new Date().toISOString(),
      },
      // Port Harcourt to Lagos
      {
        id: 'FL008',
        airline: 'Dana Air',
        flightNumber: 'DA-231',
        from: 'Port Harcourt (PHC)',
        to: 'Lagos (LOS)',
        departureDate: '2025-11-21',
        departureTime: '02:00 PM',
        arrivalDate: '2025-11-21',
        arrivalTime: '03:10 PM',
        duration: '1h 10m',
        price: 39000,
        availableSeats: 105,
        availableClasses: ['Economy'],
        layovers: 0,
        aircraft: 'Boeing 737',
        createdAt: new Date().toISOString(),
      },
      // Abuja to Port Harcourt
      {
        id: 'FL009',
        airline: 'Ibom Air',
        flightNumber: 'IB-315',
        from: 'Abuja (ABV)',
        to: 'Port Harcourt (PHC)',
        departureDate: '2025-11-22',
        departureTime: '10:00 AM',
        arrivalDate: '2025-11-22',
        arrivalTime: '11:15 AM',
        duration: '1h 15m',
        price: 43000,
        availableSeats: 90,
        availableClasses: ['Economy', 'Business'],
        layovers: 0,
        aircraft: 'Bombardier CRJ900',
        createdAt: new Date().toISOString(),
      },
      // Lagos to Kano
      {
        id: 'FL010',
        airline: 'Azman Air',
        flightNumber: 'ZQ-501',
        from: 'Lagos (LOS)',
        to: 'Kano (KAN)',
        departureDate: '2025-11-22',
        departureTime: '07:00 AM',
        arrivalDate: '2025-11-22',
        arrivalTime: '08:45 AM',
        duration: '1h 45m',
        price: 50000,
        availableSeats: 140,
        availableClasses: ['Economy'],
        layovers: 0,
        aircraft: 'Boeing 737',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'FL011',
        airline: 'Max Air',
        flightNumber: 'VM-601',
        from: 'Lagos (LOS)',
        to: 'Kano (KAN)',
        departureDate: '2025-11-22',
        departureTime: '01:30 PM',
        arrivalDate: '2025-11-22',
        arrivalTime: '03:15 PM',
        duration: '1h 45m',
        price: 52000,
        availableSeats: 125,
        availableClasses: ['Economy', 'Business'],
        layovers: 0,
        aircraft: 'Boeing 737',
        createdAt: new Date().toISOString(),
      },
      // Abuja to Kano
      {
        id: 'FL012',
        airline: 'Air Peace',
        flightNumber: 'P4-7301',
        from: 'Abuja (ABV)',
        to: 'Kano (KAN)',
        departureDate: '2025-11-23',
        departureTime: '09:30 AM',
        arrivalDate: '2025-11-23',
        arrivalTime: '10:30 AM',
        duration: '1h 00m',
        price: 38000,
        availableSeats: 100,
        availableClasses: ['Economy', 'Business'],
        layovers: 0,
        aircraft: 'Boeing 737',
        createdAt: new Date().toISOString(),
      },
      // Lagos to Enugu
      {
        id: 'FL013',
        airline: 'Air Peace',
        flightNumber: 'P4-7401',
        from: 'Lagos (LOS)',
        to: 'Enugu (ENU)',
        departureDate: '2025-11-23',
        departureTime: '08:00 AM',
        arrivalDate: '2025-11-23',
        arrivalTime: '09:10 AM',
        duration: '1h 10m',
        price: 40000,
        availableSeats: 110,
        availableClasses: ['Economy', 'Business'],
        layovers: 0,
        aircraft: 'Boeing 737',
        createdAt: new Date().toISOString(),
      },
      // Lagos to Calabar
      {
        id: 'FL014',
        airline: 'Ibom Air',
        flightNumber: 'IB-421',
        from: 'Lagos (LOS)',
        to: 'Calabar (CBQ)',
        departureDate: '2025-11-24',
        departureTime: '11:00 AM',
        arrivalDate: '2025-11-24',
        arrivalTime: '12:25 PM',
        duration: '1h 25m',
        price: 44000,
        availableSeats: 95,
        availableClasses: ['Economy', 'Business'],
        layovers: 0,
        aircraft: 'Bombardier CRJ900',
        createdAt: new Date().toISOString(),
      },
      // Abuja to Kaduna
      {
        id: 'FL015',
        airline: 'Overland Airways',
        flightNumber: 'OF-151',
        from: 'Abuja (ABV)',
        to: 'Kaduna (KAD)',
        departureDate: '2025-11-24',
        departureTime: '03:00 PM',
        arrivalDate: '2025-11-24',
        arrivalTime: '03:40 PM',
        duration: '40m',
        price: 28000,
        availableSeats: 45,
        availableClasses: ['Economy'],
        layovers: 0,
        aircraft: 'ATR 72',
        createdAt: new Date().toISOString(),
      },
    ];
    
    for (const flight of sampleFlights) {
      await kv.set(`flight:${flight.id}`, flight);
    }
    
    return c.json({ success: true, message: 'Sample data initialized' });
  } catch (error) {
    console.log(`Init sample data error: ${error.message}`);
    return c.json({ error: 'Failed to initialize data' }, 500);
  }
});

Deno.serve(app.fetch);