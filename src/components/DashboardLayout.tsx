import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { Scissors, LogOut, Calendar, Clock, Users, Settings, Home } from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { profile, signOut } = useAuth();
  const location = useLocation();
  const isAdmin = profile?.role === 'admin';

  const navItems = isAdmin
    ? [
        { to: '/admin', label: 'Dashboard', icon: Home },
        { to: '/admin/appointments', label: 'Appointments', icon: Calendar },
        { to: '/admin/clients', label: 'Clients', icon: Users },
        { to: '/admin/services', label: 'Services', icon: Settings },
      ]
    : [
        { to: '/client', label: 'Dashboard', icon: Home },
        { to: '/client/book', label: 'Book', icon: Calendar },
        { to: '/client/appointments', label: 'My Appointments', icon: Clock },
      ];

  return (
    <div className="min-h-screen bg-background">
      {/* Top Nav */}
      <header className="border-b bg-card sticky top-0 z-30">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full salon-gradient flex items-center justify-center">
              <Scissors className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg text-foreground">Smart Salon</span>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`salon-btn-ghost ${location.pathname === item.to ? 'bg-secondary text-foreground' : ''}`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:block">
              {profile?.name}
            </span>
            <button onClick={signOut} className="salon-btn-ghost text-destructive">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t z-30 flex justify-around py-2">
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`flex flex-col items-center gap-1 px-3 py-1 text-xs ${location.pathname === item.to ? 'text-primary' : 'text-muted-foreground'}`}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Content */}
      <main className="container py-6 pb-24 md:pb-6">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
