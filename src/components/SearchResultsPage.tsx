import { Plane, Clock, DollarSign, Filter } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Slider } from './ui/slider';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';
import { useState } from 'react';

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
  availableSeats: number;
  availableClasses: string[];
  layovers: number;
  aircraft: string;
}

interface SearchResultsPageProps {
  flights: Flight[];
  onSelectFlight: (flight: Flight) => void;
  onNavigate: (page: string) => void;
}

export function SearchResultsPage({ flights, onSelectFlight, onNavigate }: SearchResultsPageProps) {
  const [priceRange, setPriceRange] = useState([0, 2000]);
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);

  const airlines = Array.from(new Set(flights.map(f => f.airline)));

  const filteredFlights = flights.filter(flight => {
    const priceMatch = flight.price >= priceRange[0] && flight.price <= priceRange[1];
    const airlineMatch = selectedAirlines.length === 0 || selectedAirlines.includes(flight.airline);
    const classMatch = selectedClasses.length === 0 || 
      selectedClasses.some(c => flight.availableClasses.includes(c));
    
    return priceMatch && airlineMatch && classMatch;
  });

  const toggleAirline = (airline: string) => {
    setSelectedAirlines(prev => 
      prev.includes(airline) 
        ? prev.filter(a => a !== airline)
        : [...prev, airline]
    );
  };

  const toggleClass = (flightClass: string) => {
    setSelectedClasses(prev => 
      prev.includes(flightClass) 
        ? prev.filter(c => c !== flightClass)
        : [...prev, flightClass]
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl mb-2">Available Flights</h1>
          <p className="text-gray-600">
            {filteredFlights.length} flight{filteredFlights.length !== 1 ? 's' : ''} found
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-20">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="w-5 h-5" />
                <h2 className="text-xl">Filters</h2>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <Label className="mb-2 block">Price Range</Label>
                <Slider
                  value={priceRange}
                  onValueChange={setPriceRange}
                  min={0}
                  max={2000}
                  step={50}
                  className="mb-2"
                />
                <div className="flex justify-between text-sm text-gray-600">
                  <span>₦{priceRange[0]}</span>
                  <span>₦{priceRange[1]}</span>
                </div>
              </div>

              {/* Airlines */}
              <div className="mb-6">
                <Label className="mb-2 block">Airlines</Label>
                <div className="space-y-2">
                  {airlines.map(airline => (
                    <div key={airline} className="flex items-center">
                      <Checkbox
                        id={`airline-${airline}`}
                        checked={selectedAirlines.includes(airline)}
                        onCheckedChange={() => toggleAirline(airline)}
                      />
                      <label
                        htmlFor={`airline-${airline}`}
                        className="ml-2 text-sm cursor-pointer"
                      >
                        {airline}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Class */}
              <div>
                <Label className="mb-2 block">Class</Label>
                <div className="space-y-2">
                  {['Economy', 'Premium Economy', 'Business', 'First Class'].map(flightClass => (
                    <div key={flightClass} className="flex items-center">
                      <Checkbox
                        id={`class-${flightClass}`}
                        checked={selectedClasses.includes(flightClass)}
                        onCheckedChange={() => toggleClass(flightClass)}
                      />
                      <label
                        htmlFor={`class-${flightClass}`}
                        className="ml-2 text-sm cursor-pointer"
                      >
                        {flightClass}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full mt-6"
                onClick={() => {
                  setPriceRange([0, 2000]);
                  setSelectedAirlines([]);
                  setSelectedClasses([]);
                }}
              >
                Clear Filters
              </Button>
            </Card>
          </div>

          {/* Flight Results */}
          <div className="lg:col-span-3">
            <div className="space-y-4">
              {filteredFlights.length === 0 ? (
                <Card className="p-12 text-center">
                  <Plane className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-xl mb-2">No flights found</h3>
                  <p className="text-gray-600 mb-4">
                    Try adjusting your filters or search criteria
                  </p>
                  <Button onClick={() => onNavigate('home')}>
                    New Search
                  </Button>
                </Card>
              ) : (
                filteredFlights.map(flight => (
                  <Card key={flight.id} className="p-6 hover:shadow-lg transition-shadow">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-xl">{flight.airline}</h3>
                          <Badge variant="outline">{flight.flightNumber}</Badge>
                        </div>

                        <div className="grid grid-cols-3 gap-4 mb-4">
                          <div>
                            <p className="text-sm text-gray-600">Departure</p>
                            <p className="text-lg">{flight.departureTime}</p>
                            <p className="text-sm text-gray-600">{flight.from}</p>
                          </div>

                          <div className="text-center">
                            <p className="text-sm text-gray-600 mb-1">Duration</p>
                            <div className="flex items-center justify-center gap-2">
                              <div className="h-px bg-gray-300 flex-1" />
                              <Clock className="w-4 h-4 text-gray-400" />
                              <div className="h-px bg-gray-300 flex-1" />
                            </div>
                            <p className="text-sm mt-1">{flight.duration}</p>
                            {flight.layovers > 0 && (
                              <p className="text-xs text-orange-600">
                                {flight.layovers} stop{flight.layovers > 1 ? 's' : ''}
                              </p>
                            )}
                          </div>

                          <div className="text-right">
                            <p className="text-sm text-gray-600">Arrival</p>
                            <p className="text-lg">{flight.arrivalTime}</p>
                            <p className="text-sm text-gray-600">{flight.to}</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {flight.availableClasses.map(cls => (
                            <Badge key={cls} variant="secondary">
                              {cls}
                            </Badge>
                          ))}
                          <Badge variant="outline">
                            {flight.availableSeats} seats left
                          </Badge>
                        </div>
                      </div>

                      <div className="md:text-right md:pl-6 md:border-l">
                        <p className="text-sm text-gray-600 mb-1">From</p>
                        <p className="text-3xl text-blue-600 mb-4">
                          ₦{flight.price.toLocaleString()}
                        </p>
                        <Button
                          className="w-full md:w-auto"
                          onClick={() => onSelectFlight(flight)}
                        >
                          Book Now
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}