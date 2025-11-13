import { Search, Calendar, Users, Plane } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { useState } from 'react';

interface HomePageProps {
  onSearch: (searchParams: any) => void;
  onNavigate: (page: string) => void;
}

// Nigerian cities with airport codes
const nigerianCities = [
  { value: 'Lagos (LOS)', label: 'Lagos (LOS)' },
  { value: 'Abuja (ABV)', label: 'Abuja (ABV)' },
  { value: 'Port Harcourt (PHC)', label: 'Port Harcourt (PHC)' },
  { value: 'Kano (KAN)', label: 'Kano (KAN)' },
  { value: 'Enugu (ENU)', label: 'Enugu (ENU)' },
  { value: 'Calabar (CBQ)', label: 'Calabar (CBQ)' },
  { value: 'Kaduna (KAD)', label: 'Kaduna (KAD)' },
];

export function HomePage({ onSearch, onNavigate }: HomePageProps) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [flightClass, setFlightClass] = useState('');

  const handleSearch = () => {
    onSearch({ from, to, date, flightClass });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      {/* Hero Section */}
      <div className="relative bg-blue-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl mb-4">
              Book Your Flight Across Nigeria with Ease
            </h1>
            <p className="text-xl text-blue-100">
              Search, compare, and book flights to destinations across Nigeria
            </p>
          </div>

          {/* Search Form */}
          <Card className="max-w-4xl mx-auto p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="from">From</Label>
                <Select value={from} onValueChange={setFrom}>
                  <SelectTrigger id="from">
                    <SelectValue placeholder="Select departure city" />
                  </SelectTrigger>
                  <SelectContent>
                    {nigerianCities.map((city) => (
                      <SelectItem key={city.value} value={city.value}>
                        {city.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="to">To</Label>
                <Select value={to} onValueChange={setTo}>
                  <SelectTrigger id="to">
                    <SelectValue placeholder="Select destination city" />
                  </SelectTrigger>
                  <SelectContent>
                    {nigerianCities.map((city) => (
                      <SelectItem key={city.value} value={city.value}>
                        {city.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="date">Date</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    id="date"
                    type="date"
                    className="pl-10"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="class">Class</Label>
                <Select value={flightClass} onValueChange={setFlightClass}>
                  <SelectTrigger id="class">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Economy">Economy</SelectItem>
                    <SelectItem value="Premium Economy">Premium Economy</SelectItem>
                    <SelectItem value="Business">Business</SelectItem>
                    <SelectItem value="First Class">First Class</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button 
              className="w-full mt-6"
              size="lg"
              onClick={handleSearch}
            >
              <Search className="w-5 h-5 mr-2" />
              Search Flights
            </Button>
          </Card>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl mb-4">Why Choose SkyBooker?</h2>
          <p className="text-gray-600">
            Your trusted partner for seamless flight bookings
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="p-6 text-center hover:shadow-lg transition-shadow">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl mb-2">Easy Search</h3>
            <p className="text-gray-600">
              Find the perfect flight with our intuitive search engine
            </p>
          </Card>

          <Card className="p-6 text-center hover:shadow-lg transition-shadow">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plane className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl mb-2">Best Airlines</h3>
            <p className="text-gray-600">
              Partner with top airlines worldwide for quality service
            </p>
          </Card>

          <Card className="p-6 text-center hover:shadow-lg transition-shadow">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl mb-2">24/7 Support</h3>
            <p className="text-gray-600">
              Our team is always ready to assist you with your bookings
            </p>
          </Card>
        </div>
      </div>

      {/* Featured Offers */}
      <div className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl mb-4">Popular Routes in Nigeria</h2>
            <p className="text-gray-600">
              Explore our most booked domestic routes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
              <div className="h-48 bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white">
                <div className="text-center">
                  <Plane className="w-12 h-12 mx-auto mb-2" />
                  <p className="text-2xl">Lagos → Abuja</p>
                </div>
              </div>
              <div className="p-6">
                <p className="text-gray-600 mb-2">Starting from</p>
                <p className="text-3xl text-blue-600 mb-4">₦42,000</p>
                <Button className="w-full" onClick={() => onNavigate('search')}>
                  View Flights
                </Button>
              </div>
            </Card>

            <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
              <div className="h-48 bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white">
                <div className="text-center">
                  <Plane className="w-12 h-12 mx-auto mb-2" />
                  <p className="text-2xl">Lagos → Port Harcourt</p>
                </div>
              </div>
              <div className="p-6">
                <p className="text-gray-600 mb-2">Starting from</p>
                <p className="text-3xl text-blue-600 mb-4">₦38,000</p>
                <Button className="w-full" onClick={() => onNavigate('search')}>
                  View Flights
                </Button>
              </div>
            </Card>

            <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
              <div className="h-48 bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white">
                <div className="text-center">
                  <Plane className="w-12 h-12 mx-auto mb-2" />
                  <p className="text-2xl">Lagos → Kano</p>
                </div>
              </div>
              <div className="p-6">
                <p className="text-gray-600 mb-2">Starting from</p>
                <p className="text-3xl text-blue-600 mb-4">₦50,000</p>
                <Button className="w-full" onClick={() => onNavigate('search')}>
                  View Flights
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                  <Plane className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl">SkyBooker</span>
              </div>
              <p className="text-gray-400 text-sm">
                Your trusted flight booking platform for seamless travel experiences.
              </p>
            </div>

            <div>
              <h3 className="mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <button onClick={() => onNavigate('home')} className="hover:text-white">
                    Home
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('search')} className="hover:text-white">
                    Search Flights
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('contact')} className="hover:text-white">
                    Contact Us
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4">Support</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Help Center</li>
                <li>Terms of Service</li>
                <li>Privacy Policy</li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4">Contact</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>support@skybooker.com</li>
                <li>+1 (555) 123-4567</li>
                <li>Available 24/7</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>© 2025 SkyBooker. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}