import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { 
  Plane, 
  Users, 
  DollarSign, 
  Calendar,
  Plus,
  Edit,
  Trash2,
} from 'lucide-react';

interface AdminDashboardProps {
  stats: any;
  flights: any[];
  bookings: any[];
  users: any[];
  onAddFlight: (flightData: any) => void;
  onUpdateFlight: (id: string, flightData: any) => void;
  onDeleteFlight: (id: string) => void;
}

export function AdminDashboard({
  stats,
  flights,
  bookings,
  users,
  onAddFlight,
  onUpdateFlight,
  onDeleteFlight,
}: AdminDashboardProps) {
  const [isAddFlightOpen, setIsAddFlightOpen] = useState(false);
  const [editingFlight, setEditingFlight] = useState<any>(null);
  const [flightForm, setFlightForm] = useState({
    airline: '',
    flightNumber: '',
    from: '',
    to: '',
    departureDate: '',
    departureTime: '',
    arrivalDate: '',
    arrivalTime: '',
    duration: '',
    price: '',
    availableSeats: '',
    availableClasses: [] as string[],
    layovers: '0',
    aircraft: '',
  });

  const handleAddFlight = () => {
    onAddFlight({
      ...flightForm,
      price: parseFloat(flightForm.price),
      availableSeats: parseInt(flightForm.availableSeats),
      layovers: parseInt(flightForm.layovers),
    });
    setIsAddFlightOpen(false);
    resetForm();
  };

  const handleUpdateFlight = () => {
    if (editingFlight) {
      onUpdateFlight(editingFlight.id, {
        ...flightForm,
        price: parseFloat(flightForm.price),
        availableSeats: parseInt(flightForm.availableSeats),
        layovers: parseInt(flightForm.layovers),
      });
      setEditingFlight(null);
      resetForm();
    }
  };

  const resetForm = () => {
    setFlightForm({
      airline: '',
      flightNumber: '',
      from: '',
      to: '',
      departureDate: '',
      departureTime: '',
      arrivalDate: '',
      arrivalTime: '',
      duration: '',
      price: '',
      availableSeats: '',
      availableClasses: [],
      layovers: '0',
      aircraft: '',
    });
  };

  const startEdit = (flight: any) => {
    setEditingFlight(flight);
    setFlightForm({
      airline: flight.airline,
      flightNumber: flight.flightNumber,
      from: flight.from,
      to: flight.to,
      departureDate: flight.departureDate,
      departureTime: flight.departureTime,
      arrivalDate: flight.arrivalDate,
      arrivalTime: flight.arrivalTime,
      duration: flight.duration,
      price: flight.price.toString(),
      availableSeats: flight.availableSeats.toString(),
      availableClasses: flight.availableClasses,
      layovers: flight.layovers.toString(),
      aircraft: flight.aircraft,
    });
  };

  const toggleClass = (cls: string) => {
    setFlightForm(prev => ({
      ...prev,
      availableClasses: prev.availableClasses.includes(cls)
        ? prev.availableClasses.filter(c => c !== cls)
        : [...prev.availableClasses, cls]
    }));
  };

  const FlightFormDialog = ({ mode }: { mode: 'add' | 'edit' }) => (
    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>{mode === 'add' ? 'Add New Flight' : 'Edit Flight'}</DialogTitle>
        <DialogDescription>
          {mode === 'add' ? 'Create a new flight entry' : 'Update flight information'}
        </DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Airline</Label>
          <Input
            value={flightForm.airline}
            onChange={(e) => setFlightForm({ ...flightForm, airline: e.target.value })}
            placeholder="SkyWings Airlines"
          />
        </div>

        <div>
          <Label>Flight Number</Label>
          <Input
            value={flightForm.flightNumber}
            onChange={(e) => setFlightForm({ ...flightForm, flightNumber: e.target.value })}
            placeholder="SW-101"
          />
        </div>

        <div>
          <Label>From</Label>
          <Input
            value={flightForm.from}
            onChange={(e) => setFlightForm({ ...flightForm, from: e.target.value })}
            placeholder="New York (JFK)"
          />
        </div>

        <div>
          <Label>To</Label>
          <Input
            value={flightForm.to}
            onChange={(e) => setFlightForm({ ...flightForm, to: e.target.value })}
            placeholder="London (LHR)"
          />
        </div>

        <div>
          <Label>Departure Date</Label>
          <Input
            type="date"
            value={flightForm.departureDate}
            onChange={(e) => setFlightForm({ ...flightForm, departureDate: e.target.value })}
          />
        </div>

        <div>
          <Label>Departure Time</Label>
          <Input
            value={flightForm.departureTime}
            onChange={(e) => setFlightForm({ ...flightForm, departureTime: e.target.value })}
            placeholder="10:00 AM"
          />
        </div>

        <div>
          <Label>Arrival Date</Label>
          <Input
            type="date"
            value={flightForm.arrivalDate}
            onChange={(e) => setFlightForm({ ...flightForm, arrivalDate: e.target.value })}
          />
        </div>

        <div>
          <Label>Arrival Time</Label>
          <Input
            value={flightForm.arrivalTime}
            onChange={(e) => setFlightForm({ ...flightForm, arrivalTime: e.target.value })}
            placeholder="10:00 PM"
          />
        </div>

        <div>
          <Label>Duration</Label>
          <Input
            value={flightForm.duration}
            onChange={(e) => setFlightForm({ ...flightForm, duration: e.target.value })}
            placeholder="7h 00m"
          />
        </div>

        <div>
          <Label>Price (NGN)</Label>
          <Input
            type="number"
            value={flightForm.price}
            onChange={(e) => setFlightForm({ ...flightForm, price: e.target.value })}
            placeholder="850"
          />
        </div>

        <div>
          <Label>Available Seats</Label>
          <Input
            type="number"
            value={flightForm.availableSeats}
            onChange={(e) => setFlightForm({ ...flightForm, availableSeats: e.target.value })}
            placeholder="45"
          />
        </div>

        <div>
          <Label>Aircraft</Label>
          <Input
            value={flightForm.aircraft}
            onChange={(e) => setFlightForm({ ...flightForm, aircraft: e.target.value })}
            placeholder="Boeing 787"
          />
        </div>

        <div>
          <Label>Layovers</Label>
          <Input
            type="number"
            value={flightForm.layovers}
            onChange={(e) => setFlightForm({ ...flightForm, layovers: e.target.value })}
            placeholder="0"
          />
        </div>

        <div className="col-span-2">
          <Label>Available Classes</Label>
          <div className="flex flex-wrap gap-2 mt-2">
            {['Economy', 'Premium Economy', 'Business', 'First Class'].map(cls => (
              <Badge
                key={cls}
                variant={flightForm.availableClasses.includes(cls) ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => toggleClass(cls)}
              >
                {cls}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      <DialogFooter>
        <Button
          variant="outline"
          onClick={() => {
            mode === 'add' ? setIsAddFlightOpen(false) : setEditingFlight(null);
            resetForm();
          }}
        >
          Cancel
        </Button>
        <Button onClick={mode === 'add' ? handleAddFlight : handleUpdateFlight}>
          {mode === 'add' ? 'Add Flight' : 'Update Flight'}
        </Button>
      </DialogFooter>
    </DialogContent>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage flights, bookings, and users</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Flights</p>
                <p className="text-3xl">{stats?.totalFlights || 0}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Plane className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Active Users</p>
                <p className="text-3xl">{stats?.activeUsers || 0}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
                <p className="text-3xl">{stats?.totalBookings || 0}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Revenue</p>
                <p className="text-3xl">₦{(stats?.revenue || 0).toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="flights" className="space-y-6">
          <TabsList>
            <TabsTrigger value="flights">Flights</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
          </TabsList>

          {/* Flights Tab */}
          <TabsContent value="flights">
            <Card className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl">Flight Management</h2>
                <Dialog open={isAddFlightOpen} onOpenChange={setIsAddFlightOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Flight
                    </Button>
                  </DialogTrigger>
                  <FlightFormDialog mode="add" />
                </Dialog>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Flight</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>Date & Time</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Seats</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {flights.map((flight) => (
                      <TableRow key={flight.id}>
                        <TableCell>
                          <div>
                            <p className="">{flight.airline}</p>
                            <p className="text-sm text-gray-600">{flight.flightNumber}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">{flight.from}</p>
                          <p className="text-sm">→ {flight.to}</p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">{flight.departureDate}</p>
                          <p className="text-sm text-gray-600">{flight.departureTime}</p>
                        </TableCell>
                        <TableCell>₦{flight.price}</TableCell>
                        <TableCell>{flight.availableSeats}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Dialog open={editingFlight?.id === flight.id} onOpenChange={(open) => {
                              if (!open) {
                                setEditingFlight(null);
                                resetForm();
                              }
                            }}>
                              <DialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => startEdit(flight)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </DialogTrigger>
                              <FlightFormDialog mode="edit" />
                            </Dialog>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => onDeleteFlight(flight.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </TabsContent>

          {/* Bookings Tab */}
          <TabsContent value="bookings">
            <Card className="p-6">
              <h2 className="text-2xl mb-6">All Bookings</h2>
              
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Booking ID</TableHead>
                      <TableHead>Passenger</TableHead>
                      <TableHead>Flight</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookings.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell className="">{booking.id}</TableCell>
                        <TableCell>
                          <div>
                            <p className="">{booking.passengerName}</p>
                            <p className="text-sm text-gray-600">{booking.email}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="">{booking.flightNumber}</p>
                          <p className="text-sm text-gray-600">{booking.airline}</p>
                        </TableCell>
                        <TableCell className="text-sm">{booking.departureDate}</TableCell>
                        <TableCell>₦{booking.totalPrice?.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                            {booking.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card className="p-6">
              <h2 className="text-2xl mb-6">User Management</h2>
              
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge variant={user.role === 'admin' ? 'default' : 'outline'}>
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}