import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Plane, Calendar, Clock, User, Mail, AlertCircle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';

interface Booking {
  id: string;
  flightNumber: string;
  airline: string;
  route: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  passengerName: string;
  seatClass: string;
  totalPrice: number;
  status: string;
  createdAt: string;
}

interface UserDashboardProps {
  bookings: Booking[];
  user: any;
  onCancelBooking: (bookingId: string) => void;
  onViewTicket: (booking: Booking) => void;
  onNavigate: (page: string) => void;
}

export function UserDashboard({ 
  bookings, 
  user, 
  onCancelBooking, 
  onViewTicket,
  onNavigate 
}: UserDashboardProps) {
  const upcomingBookings = bookings.filter(b => 
    b.status === 'confirmed' && new Date(b.departureDate) >= new Date()
  );
  
  const pastBookings = bookings.filter(b => 
    b.status === 'confirmed' && new Date(b.departureDate) < new Date()
  );
  
  const cancelledBookings = bookings.filter(b => b.status === 'cancelled');

  const BookingCard = ({ booking }: { booking: Booking }) => (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-xl">{booking.airline}</h3>
            <Badge variant="outline">{booking.flightNumber}</Badge>
            <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
              {booking.status}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm text-gray-600 mb-1">Route</p>
              <p className="">{booking.route}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Date & Time</p>
              <p className="">{booking.departureDate}</p>
              <p className="text-sm">{booking.departureTime} - {booking.arrivalTime}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Passenger</p>
              <p className="">{booking.passengerName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Class</p>
              <p className="">{booking.seatClass}</p>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center gap-2">
              <p className="text-sm text-gray-600">Total Paid:</p>
              <p className="text-xl text-blue-600">₦{booking.totalPrice?.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="flex md:flex-col gap-2">
          <Button
            variant="outline"
            onClick={() => onViewTicket(booking)}
            className="flex-1 md:flex-initial"
          >
            View Ticket
          </Button>
          {booking.status === 'confirmed' && new Date(booking.departureDate) >= new Date() && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="flex-1 md:flex-initial">
                  Cancel
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel Booking?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to cancel this booking? This action cannot be undone.
                    You may be subject to cancellation fees.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep Booking</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onCancelBooking(booking.id)}>
                    Yes, Cancel
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl mb-2">My Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.name}!</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Upcoming Flights</p>
                <p className="text-3xl">{upcomingBookings.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Plane className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
                <p className="text-3xl">{bookings.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Past Trips</p>
                <p className="text-3xl">{pastBookings.length}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Bookings Tabs */}
        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList>
            <TabsTrigger value="upcoming">
              Upcoming ({upcomingBookings.length})
            </TabsTrigger>
            <TabsTrigger value="past">
              Past ({pastBookings.length})
            </TabsTrigger>
            <TabsTrigger value="cancelled">
              Cancelled ({cancelledBookings.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-4">
            {upcomingBookings.length === 0 ? (
              <Card className="p-12 text-center">
                <Plane className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-xl mb-2">No Upcoming Flights</h3>
                <p className="text-gray-600 mb-4">
                  You don't have any upcoming bookings
                </p>
                <Button onClick={() => onNavigate('search')}>
                  Search Flights
                </Button>
              </Card>
            ) : (
              upcomingBookings.map(booking => (
                <BookingCard key={booking.id} booking={booking} />
              ))
            )}
          </TabsContent>

          <TabsContent value="past" className="space-y-4">
            {pastBookings.length === 0 ? (
              <Card className="p-12 text-center">
                <Clock className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-xl mb-2">No Past Flights</h3>
                <p className="text-gray-600">
                  Your travel history will appear here
                </p>
              </Card>
            ) : (
              pastBookings.map(booking => (
                <BookingCard key={booking.id} booking={booking} />
              ))
            )}
          </TabsContent>

          <TabsContent value="cancelled" className="space-y-4">
            {cancelledBookings.length === 0 ? (
              <Card className="p-12 text-center">
                <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-xl mb-2">No Cancelled Bookings</h3>
                <p className="text-gray-600">
                  You haven't cancelled any bookings
                </p>
              </Card>
            ) : (
              cancelledBookings.map(booking => (
                <BookingCard key={booking.id} booking={booking} />
              ))
            )}
          </TabsContent>
        </Tabs>

        {/* Profile Card */}
        <Card className="p-6 mt-8">
          <h2 className="text-xl mb-4">Profile Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <User className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="">{user?.name}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="">{user?.email}</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}