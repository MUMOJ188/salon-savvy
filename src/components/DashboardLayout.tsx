import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Scissors, LogOut, Calendar, Clock, Users, Settings, Home, User, Cog, ArrowLeft, ShoppingCart, X } from 'lucide-react';
import Footer from '@/components/Footer';
import NotificationBell from '@/components/NotificationBell';
import ChatWidget from '@/components/ChatWidget';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = profile?.role === 'admin';

  const navItems = isAdmin
    ? [
        { to: '/admin', label: 'Dashboard', icon: Home },
        { to: '/admin/appointments', label: 'Appointments', icon: Calendar },
        { to: '/admin/clients', label: 'Clients', icon: Users },
        { to: '/admin/services', label: 'Services', icon: Settings },
        { to: '/admin/settings', label: 'Settings', icon: Cog },
      ]
    : [
        { to: '/client', label: 'Dashboard', icon: Home },
        { to: '/client/book', label: 'Book', icon: Calendar },
        { to: '/client/appointments', label: 'My Appointments', icon: Clock },
        { to: '/client/settings', label: 'Settings', icon: Cog },
      ];

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(180deg, #3B0A0A 0%, #7A2E00 40%, #C05A00 100%)' }}>
      {/* Top Nav */}
      <header className="border-b bg-burgundy sticky top-0 z-30 shadow-lg">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-burgundy-foreground/80 hover:bg-burgundy-foreground/10 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-9 h-9 rounded-full salon-gradient flex items-center justify-center shadow-md">
              <Scissors className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg text-burgundy-foreground">Smart Salon</span>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  location.pathname === item.to
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'text-burgundy-foreground/80 hover:bg-burgundy-foreground/10 hover:text-burgundy-foreground'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {!isAdmin && <CartDropdown />}
            <NotificationBell />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-sm font-bold text-primary-foreground shadow-md overflow-hidden focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    getInitials(profile?.name)
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <p className="font-semibold">{profile?.name}</p>
                  <p className="text-xs text-muted-foreground font-normal">{profile?.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to={isAdmin ? '/admin/settings' : '/client/settings'} className="cursor-pointer">
                    <Cog className="w-4 h-4 mr-2" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={signOut} className="cursor-pointer">
                  <LogOut className="w-4 h-4 mr-2" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Mobile Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-burgundy border-t border-burgundy-foreground/10 z-30 flex justify-around py-2 shadow-[0_-4px_20px_rgba(0,0,0,0.15)]">
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`flex flex-col items-center gap-1 px-3 py-1 text-xs rounded-lg transition-all duration-200 ${
              location.pathname === item.to
                ? 'text-primary'
                : 'text-burgundy-foreground/60'
            }`}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Content */}
      <main className="container py-8 pb-24 md:pb-8">
        {children}
      </main>

      <ChatWidget />
      <Footer />
    </div>
  );
};

export default DashboardLayout;
