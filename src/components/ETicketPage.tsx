import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Plane, Download, Mail, Check, Calendar, Clock, User, CreditCard } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { useRef } from 'react';

interface ETicketPageProps {
  booking: any;
  onNavigate: (page: string) => void;
}

export function ETicketPage({ booking, onNavigate }: ETicketPageProps) {
  const ticketRef = useRef<HTMLDivElement>(null);

  const handleDownload = () => {
    try {
      // Create a printable version
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        toast.error('Please allow popups to download the ticket');
        return;
      }

      const ticketHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>E-Ticket - ${booking.id}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: Arial, sans-serif; 
              padding: 40px; 
              background: #f9fafb;
            }
            .ticket {
              max-width: 800px;
              margin: 0 auto;
              background: white;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            }
            .header {
              background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
              color: white;
              padding: 30px;
              text-align: center;
            }
            .header h1 { font-size: 28px; margin-bottom: 10px; }
            .header p { font-size: 14px; opacity: 0.9; }
            .badge {
              display: inline-block;
              background: #16a34a;
              color: white;
              padding: 6px 16px;
              border-radius: 20px;
              font-size: 12px;
              margin-top: 10px;
            }
            .content { padding: 40px; }
            .section { margin-bottom: 30px; padding-bottom: 30px; border-bottom: 1px solid #e5e7eb; }
            .section:last-child { border-bottom: none; }
            .section h3 { font-size: 18px; margin-bottom: 20px; color: #1f2937; }
            .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
            .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
            .field { margin-bottom: 15px; }
            .label { font-size: 12px; color: #6b7280; margin-bottom: 5px; }
            .value { font-size: 16px; color: #111827; font-weight: 600; }
            .route {
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 20px;
            }
            .route-city {
              flex: 1;
              text-align: center;
            }
            .route-city.from { text-align: left; }
            .route-city.to { text-align: right; }
            .route-city .city { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
            .route-arrow {
              color: #9ca3af;
              font-size: 20px;
            }
            .total-box {
              background: #f0fdf4;
              border: 2px solid #86efac;
              border-radius: 8px;
              padding: 30px;
              text-align: center;
            }
            .total-box h3 { font-size: 18px; margin-bottom: 10px; }
            .total-box .amount { font-size: 36px; color: #16a34a; font-weight: bold; }
            .qr-section {
              text-align: center;
              padding: 30px;
              background: #f9fafb;
              border-radius: 8px;
            }
            .qr-placeholder {
              width: 150px;
              height: 150px;
              margin: 20px auto;
              background: white;
              border: 2px dashed #d1d5db;
              border-radius: 8px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 48px;
            }
            .info-list {
              list-style: none;
              padding: 0;
            }
            .info-list li {
              padding: 8px 0;
              padding-left: 25px;
              position: relative;
            }
            .info-list li:before {
              content: "✓";
              position: absolute;
              left: 0;
              color: #16a34a;
              font-weight: bold;
            }
            @media print {
              body { background: white; padding: 0; }
              .ticket { box-shadow: none; }
            }
          </style>
        </head>
        <body>
          <div class="ticket">
            <div class="header">
              <h1>✈️ E-Ticket Confirmation</h1>
              <p>Booking ID: ${booking.id}</p>
              <span class="badge">Confirmed</span>
            </div>
            
            <div class="content">
              <div class="section">
                <h3>Flight Details</h3>
                <div class="grid">
                  <div class="field">
                    <div class="label">Airline</div>
                    <div class="value">${booking.airline}</div>
                    <div class="label">${booking.flightNumber}</div>
                  </div>
                  <div class="field">
                    <div class="label">Departure</div>
                    <div class="value">${booking.departureTime}</div>
                    <div class="label">${booking.departureDate}</div>
                  </div>
                  <div class="field">
                    <div class="label">Arrival</div>
                    <div class="value">${booking.arrivalTime}</div>
                  </div>
                </div>
              </div>

              <div class="section">
                <h3>Route</h3>
                <div class="route">
                  <div class="route-city from">
                    <div class="city">${booking.route?.split(' → ')[0]}</div>
                    <div class="label">Origin</div>
                  </div>
                  <div class="route-arrow">✈</div>
                  <div class="route-city to">
                    <div class="city">${booking.route?.split(' → ')[1]}</div>
                    <div class="label">Destination</div>
                  </div>
                </div>
              </div>

              <div class="section">
                <h3>Passenger Information</h3>
                <div class="grid-2">
                  <div class="field">
                    <div class="label">Name</div>
                    <div class="value">${booking.passengerName}</div>
                  </div>
                  <div class="field">
                    <div class="label">Email</div>
                    <div class="value">${booking.email}</div>
                  </div>
                  <div class="field">
                    <div class="label">Class</div>
                    <div class="value">${booking.seatClass}</div>
                  </div>
                  <div class="field">
                    <div class="label">Seat Preference</div>
                    <div class="value">${booking.seatPreference}</div>
                  </div>
                </div>
              </div>

              <div class="section">
                <div class="total-box">
                  <h3>Total Paid</h3>
                  <div class="amount">₦${booking.totalPrice?.toLocaleString()}</div>
                </div>
              </div>

              <div class="section">
                <div class="qr-section">
                  <p class="label">Scan this code at check-in</p>
                  <div class="qr-placeholder">📱</div>
                  <p style="font-size: 12px; color: #6b7280;">Booking Reference: ${booking.id}</p>
                </div>
              </div>

              <div class="section">
                <h3>Important Information</h3>
                <ul class="info-list">
                  <li>Please arrive at the airport at least 2 hours before departure</li>
                  <li>Bring a valid ID and this e-ticket for check-in</li>
                  <li>Check baggage allowance and restrictions before packing</li>
                  <li>You can manage your booking from your dashboard</li>
                </ul>
              </div>
            </div>
          </div>
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 250);
            }
          </script>
        </body>
        </html>
      `;

      printWindow.document.write(ticketHtml);
      printWindow.document.close();
      
      toast.success('E-ticket ready to download! Use "Save as PDF" in the print dialog.');
    } catch (error) {
      console.error('Error generating ticket:', error);
      toast.error('Failed to download ticket. Please try again.');
    }
  };

  const handleEmail = () => {
    // In a real application, this would trigger an API call to send the email
    toast.success(`E-ticket sent to ${booking.email}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Message */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
            <Check className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-4xl mb-2">Booking Confirmed!</h1>
          <p className="text-xl text-gray-600">
            Your flight has been successfully booked
          </p>
          <p className="text-sm text-gray-500 mt-2">
            A confirmation email has been sent to {booking.email}
          </p>
        </div>

        {/* E-Ticket */}
        <div ref={ticketRef}>
          <Card className="overflow-hidden mb-6 shadow-xl">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                    <Plane className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl">E-Ticket</h2>
                    <p className="text-blue-100">Booking ID: {booking.id}</p>
                  </div>
                </div>
                <Badge className="bg-green-500 hover:bg-green-600">
                  Confirmed
                </Badge>
              </div>
            </div>

            {/* Ticket Body */}
            <div className="p-6">
              {/* Flight Info */}
              <div className="mb-6">
                <h3 className="text-lg mb-4">Flight Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Airline</p>
                    <p className="text-lg">{booking.airline}</p>
                    <p className="text-sm text-gray-600">{booking.flightNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Departure</p>
                    <p className="text-lg">{booking.departureTime}</p>
                    <p className="text-sm text-gray-600">{booking.departureDate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Arrival</p>
                    <p className="text-lg">{booking.arrivalTime}</p>
                  </div>
                </div>
              </div>

              <div className="border-t pt-6 mb-6">
                <h3 className="text-lg mb-4">Route</h3>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <p className="text-2xl mb-1">{booking.route?.split(' → ')[0]}</p>
                    <p className="text-sm text-gray-600">Origin</p>
                  </div>
                  <div className="flex items-center gap-2 text-gray-400">
                    <div className="h-px bg-gray-300 w-8" />
                    <Plane className="w-6 h-6" />
                    <div className="h-px bg-gray-300 w-8" />
                  </div>
                  <div className="flex-1 text-right">
                    <p className="text-2xl mb-1">{booking.route?.split(' → ')[1]}</p>
                    <p className="text-sm text-gray-600">Destination</p>
                  </div>
                </div>
              </div>

              <div className="border-t pt-6 mb-6">
                <h3 className="text-lg mb-4">Passenger Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <User className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">Name</p>
                      <p className="">{booking.passengerName}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="">{booking.email}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CreditCard className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">Class</p>
                      <p className="">{booking.seatClass}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 flex items-center justify-center text-gray-400">
                      💺
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Seat Preference</p>
                      <p className="">{booking.seatPreference}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t pt-6">
                <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6 text-center">
                  <h3 className="text-lg">Total Paid</h3>
                  <p className="text-3xl text-green-600">
                    ₦{booking.totalPrice?.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* QR Code Placeholder */}
              <div className="border-t pt-6 mt-6">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-4">Scan this code at check-in</p>
                  <div className="w-40 h-40 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg mx-auto flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-4xl mb-2">📱</div>
                      <p className="text-xs text-gray-500">QR Code</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-4">
                    Booking Reference: {booking.id}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Button
            variant="outline"
            size="lg"
            onClick={handleDownload}
            className="w-full"
          >
            <Download className="w-5 h-5 mr-2" />
            Download Ticket
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={handleEmail}
            className="w-full"
          >
            <Mail className="w-5 h-5 mr-2" />
            Email Ticket
          </Button>
          <Button
            size="lg"
            onClick={() => onNavigate('dashboard')}
            className="w-full"
          >
            View My Bookings
          </Button>
        </div>

        {/* Important Info */}
        <Card className="p-6">
          <h3 className="text-lg mb-4">Important Information</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>Please arrive at the airport at least 2 hours before departure</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>Bring a valid ID and this e-ticket for check-in</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>Check baggage allowance and restrictions before packing</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>You can manage your booking from your dashboard</span>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}