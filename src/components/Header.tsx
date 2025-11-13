import { Bell, Menu, Plane, User, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './ui/popover';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';

interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface HeaderProps {
  user: any;
  notifications: Notification[];
  onLogout: () => void;
  onNavigate: (page: string) => void;
  onNotificationClick: (id: string) => void;
  onMarkAllRead: () => void;
}

export function Header({ 
  user, 
  notifications, 
  onLogout, 
  onNavigate,
  onNotificationClick,
  onMarkAllRead 
}: HeaderProps) {
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div 
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => onNavigate('home')}
          >
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <Plane className="w-6 h-6 text-white" />
            </div>
            <span className="text-blue-600">SkyBooker</span>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => onNavigate('home')}
              className="text-gray-700 hover:text-blue-600 transition-colors"
            >
              Home
            </button>
            <button
              onClick={() => onNavigate('search')}
              className="text-gray-700 hover:text-blue-600 transition-colors"
            >
              Search Flights
            </button>
            {user && (
              <button
                onClick={() => onNavigate(user.role === 'admin' ? 'admin' : 'dashboard')}
                className="text-gray-700 hover:text-blue-600 transition-colors"
              >
                {user.role === 'admin' ? 'Admin Dashboard' : 'My Bookings'}
              </button>
            )}
            <button
              onClick={() => onNavigate('contact')}
              className="text-gray-700 hover:text-blue-600 transition-colors"
            >
              Contact
            </button>
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                {/* Notifications */}
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative">
                      <Bell className="w-5 h-5" />
                      {unreadCount > 0 && (
                        <Badge 
                          variant="destructive" 
                          className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-xs"
                        >
                          {unreadCount}
                        </Badge>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80 p-0" align="end">
                    <div className="flex items-center justify-between p-4 border-b">
                      <h3 className="text-sm">Notifications</h3>
                      {unreadCount > 0 && (
                        <button
                          onClick={onMarkAllRead}
                          className="text-xs text-blue-600 hover:underline"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <ScrollArea className="h-80">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-gray-500 text-sm">
                          No notifications
                        </div>
                      ) : (
                        <div>
                          {notifications.map((notif) => (
                            <button
                              key={notif.id}
                              onClick={() => onNotificationClick(notif.id)}
                              className={`w-full text-left p-4 border-b hover:bg-gray-50 transition-colors ${
                                !notif.read ? 'bg-blue-50' : ''
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div className="flex-1">
                                  <p className={`text-sm ${!notif.read ? 'font-medium' : ''}`}>
                                    {notif.title}
                                  </p>
                                  <p className="text-xs text-gray-600 mt-1">
                                    {notif.message}
                                  </p>
                                  <p className="text-xs text-gray-400 mt-1">
                                    {new Date(notif.createdAt).toLocaleString()}
                                  </p>
                                </div>
                                {!notif.read && (
                                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-1" />
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </PopoverContent>
                </Popover>

                {/* User Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <User className="w-5 h-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <div className="px-2 py-1.5">
                      <p className="text-sm">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={() => onNavigate(user.role === 'admin' ? 'admin' : 'dashboard')}
                    >
                      Dashboard
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onLogout}>
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  onClick={() => onNavigate('login')}
                >
                  Login
                </Button>
                <Button onClick={() => onNavigate('signup')}>
                  Sign Up
                </Button>
              </div>
            )}

            {/* Mobile Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onNavigate('home')}>
                  Home
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('search')}>
                  Search Flights
                </DropdownMenuItem>
                {user && (
                  <DropdownMenuItem onClick={() => onNavigate(user.role === 'admin' ? 'admin' : 'dashboard')}>
                    {user.role === 'admin' ? 'Admin Dashboard' : 'My Bookings'}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => onNavigate('contact')}>
                  Contact
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
