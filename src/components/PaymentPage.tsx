import { useState } from 'react';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { CreditCard, Lock, Check } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

interface PaymentPageProps {
  bookingData: any;
  onConfirmPayment: () => void;
}

export function PaymentPage({ bookingData, onConfirmPayment }: PaymentPageProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setProcessing(false);
      onConfirmPayment();
    }, 2000);
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.slice(0, 2) + '/' + v.slice(2, 4);
    }
    return v;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-3xl mb-2">Payment</h1>
          <p className="text-gray-600">Complete your payment to confirm booking</p>
        </div>

        <Alert className="mb-6 bg-blue-50 border-blue-200">
          <Lock className="w-4 h-4 text-blue-600" />
          <AlertDescription className="text-blue-900">
            This is a demo payment form. No real payment will be processed.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Payment Form */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <h2 className="text-2xl mb-6">Payment Details</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="cardNumber"
                      placeholder="1234 5678 9012 3456"
                      className="pl-10"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      maxLength={19}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="cardName">Cardholder Name</Label>
                  <Input
                    id="cardName"
                    placeholder="JOHN DOE"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value.toUpperCase())}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiry">Expiry Date</Label>
                    <Input
                      id="expiry"
                      placeholder="MM/YY"
                      value={expiry}
                      onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                      maxLength={5}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="cvv">CVV</Label>
                    <Input
                      id="cvv"
                      placeholder="123"
                      type="password"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                      maxLength={3}
                      required
                    />
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Lock className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="text-gray-900 mb-1">Secure Payment</p>
                      <p className="text-gray-600">
                        Your payment information is encrypted and secure. We never store your card details.
                      </p>
                    </div>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  size="lg"
                  disabled={processing}
                >
                  {processing ? (
                    <>Processing Payment...</>
                  ) : (
                    <>
                      <Check className="w-5 h-5 mr-2" />
                      Pay ₦{bookingData.totalPrice?.toLocaleString()}
                    </>
                  )}
                </Button>
              </form>
            </Card>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-20">
              <h2 className="text-xl mb-4">Booking Summary</h2>
              
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-600">Flight</p>
                  <p className="">{bookingData.flightNumber}</p>
                  <p className="">{bookingData.airline}</p>
                </div>

                <div>
                  <p className="text-gray-600">Route</p>
                  <p className="">{bookingData.route}</p>
                </div>

                <div>
                  <p className="text-gray-600">Departure</p>
                  <p className="">{bookingData.departureTime}</p>
                  <p className="">{bookingData.departureDate}</p>
                </div>

                <div>
                  <p className="text-gray-600">Passenger</p>
                  <p className="">{bookingData.passengerName}</p>
                </div>

                <div>
                  <p className="text-gray-600">Class</p>
                  <p className="">{bookingData.seatClass}</p>
                </div>

                <div>
                  <p className="text-gray-600">Seat Preference</p>
                  <p className="">{bookingData.seatPreference}</p>
                </div>

                <div>
                  <p className="text-gray-600">Luggage</p>
                  <p className="">{bookingData.luggage} bag(s)</p>
                </div>

                <div className="border-t pt-3 mt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-lg">Total Amount</span>
                    <span className="text-2xl text-blue-600">
                      ₦{bookingData.totalPrice?.toLocaleString()}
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