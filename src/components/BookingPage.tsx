import { useState } from 'react';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Plane, User, Mail, Phone, Luggage } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  from: string;
  to: string;
  departureDate: string;
  departureTime: string;
  arrivalDate: string;
  arrivalTime: string;
  duration: string;
  price: number;
  availableClasses: string[];
}

interface BookingPageProps {
  flight: Flight;
  onConfirmBooking: (bookingData: any) => void;
  onNavigate: (page: string) => void;
}

export function BookingPage({ flight, onConfirmBooking, onNavigate }: BookingPageProps) {
  const [passengerName, setPassengerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [seatClass, setSeatClass] = useState('');
  const [seatPreference, setSeatPreference] = useState('');
  const [luggage, setLuggage] = useState('1');

  const calculateTotal = () => {
    let total = flight.price;
    
    // Class multipliers
    if (seatClass === 'Premium Economy') total *= 1.5;
    if (seatClass === 'Business') total *= 2.5;
    if (seatClass === 'First Class') total *= 4;
    
    // Luggage fee
    if (luggage === '2') total += 50;
    if (luggage === '3') total += 100;
    
    return total;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const bookingData = {
      flightId: flight.id,
      flightNumber: flight.flightNumber,
      airline: flight.airline,
      route: `${flight.from} → ${flight.to}`,
      departureDate: flight.departureDate,
      departureTime: flight.departureTime,
      arrivalTime: flight.arrivalTime,
      passengerName,
      email,
      phone,
      seatClass,
      seatPreference,
      luggage,
      totalPrice: calculateTotal(),
    };
    
    onConfirmBooking(bookingData);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <button
            onClick={() => onNavigate('search')}
            className="text-blue-600 hover:underline mb-2"
          >
            ← Back to search results
          </button>
          <h1 className="text-3xl">Complete Your Booking</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <h2 className="text-2xl mb-6">Passenger Information</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="name">Full Name (as per ID)</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="name"
                      placeholder="John Doe"
                      className="pl-10"
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        className="pl-10"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        className="pl-10"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="class">Seat Class</Label>
                    <Select value={seatClass} onValueChange={setSeatClass} required>
                      <SelectTrigger id="class">
                        <SelectValue placeholder="Select class" />
                      </SelectTrigger>
                      <SelectContent>
                        {flight.availableClasses.map(cls => (
                          <SelectItem key={cls} value={cls}>
                            {cls}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="seat">Seat Preference</Label>
                    <Select value={seatPreference} onValueChange={setSeatPreference} required>
                      <SelectTrigger id="seat">
                        <SelectValue placeholder="Select preference" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Window">Window</SelectItem>
                        <SelectItem value="Middle">Middle</SelectItem>
                        <SelectItem value="Aisle">Aisle</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="luggage">Checked Luggage</Label>
                  <Select value={luggage} onValueChange={setLuggage}>
                    <SelectTrigger id="luggage">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">No checked bags</SelectItem>
                      <SelectItem value="1">1 bag (included)</SelectItem>
                      <SelectItem value="2">2 bags (+$50)</SelectItem>
                      <SelectItem value="3">3 bags (+$100)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button type="submit" className="w-full" size="lg">
                  Proceed to Payment
                </Button>
              </form>
            </Card>
          </div>

          {/* Flight Summary */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-20">
              <h2 className="text-xl mb-4">Flight Summary</h2>
              
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Plane className="w-5 h-5 text-blue-600" />
                    <span className="text-lg">{flight.airline}</span>
                  </div>
                  <Badge variant="outline">{flight.flightNumber}</Badge>
                </div>

                <div className="border-t pt-4">
                  <div className="space-y-2">
                    <div>
                      <p className="text-sm text-gray-600">Route</p>
                      <p className="">{flight.from}</p>
                      <p className="">→ {flight.to}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-sm text-gray-600">Departure</p>
                        <p className="">{flight.departureTime}</p>
                        <p className="text-sm">{flight.departureDate}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Arrival</p>
                        <p className="">{flight.arrivalTime}</p>
                        <p className="text-sm">{flight.arrivalDate}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600">Duration</p>
                      <p className="">{flight.duration}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="mb-3">Price Breakdown</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Base fare</span>
                      <span>₦{flight.price}</span>
                    </div>
                    {seatClass === 'Premium Economy' && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Premium Economy</span>
                        <span>+₦{flight.price * 0.5}</span>
                      </div>
                    )}
                    {seatClass === 'Business' && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Business Class</span>
                        <span>+₦{flight.price * 1.5}</span>
                      </div>
                    )}
                    {seatClass === 'First Class' && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">First Class</span>
                        <span>+₦{flight.price * 3}</span>
                      </div>
                    )}
                    {luggage === '2' && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Extra luggage</span>
                        <span>+₦50</span>
                      </div>
                    )}
                    {luggage === '3' && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Extra luggage</span>
                        <span>+₦100</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xl">Total</span>
                    <span className="text-3xl text-blue-600">
                      ₦{calculateTotal().toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}