import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Scissors } from 'lucide-react';
import salonBg from '@/assets/salon-bg.jpg';
import Footer from '@/components/Footer';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, profile } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await signIn(email, password);
    if (error) {
      setError(error.message);
    }
    setLoading(false);
    // Navigation handled by App.tsx based on profile role
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Full-page background image */}
      <img src={salonBg} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-burgundy/60" />

      <div className="flex-1 flex relative z-10">
        {/* Left panel - branding (desktop) */}
        <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-12">
          <div className="text-center max-w-md">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl salon-gradient mb-6 shadow-xl">
              <Scissors className="w-10 h-10 text-primary-foreground" />
            </div>
            <h2 className="text-4xl font-display font-bold text-burgundy-foreground mb-4">Smart Salon</h2>
            <p className="text-burgundy-foreground/70 text-lg leading-relaxed">
              Your premium salon booking experience. Manage appointments with ease and style.
            </p>
          </div>
        </div>

        {/* Right panel - form */}
        <div className="flex-1 flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-md animate-fade-in">
            {/* Mobile logo */}
            <div className="text-center mb-8 lg:hidden">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl salon-gradient mb-4 shadow-lg">
                <Scissors className="w-8 h-8 text-primary-foreground" />
              </div>
              <h1 className="text-3xl font-display font-bold text-white drop-shadow-lg">Smart Salon</h1>
            </div>

            <div className="lg:mb-8">
              <h1 className="text-2xl font-display font-bold text-lime lg:text-3xl drop-shadow-lg">Welcome back!</h1>
              <p className="text-white/90 mt-1 drop-shadow-md text-base">Sign in to your account to continue.</p>
            </div>

            {/* Form */}
            <div className="salon-card mt-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="p-3 rounded-xl bg-destructive/10 text-destructive text-sm font-medium">
                    {error}
                  </div>
                )}

                <div>
                  <label className="salon-label">Email</label>
                  <input
                    type="email"
                    className="salon-input mt-1.5"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="salon-label">Password</label>
                  <input
                    type="password"
                    className="salon-input mt-1.5"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="flex justify-end">
                  <Link to="/forgot-password" className="text-sm text-primary font-medium hover:underline">
                    Forgot password?
                  </Link>
                </div>

                <button type="submit" className="salon-btn-primary w-full" disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>

              <p className="text-center text-sm text-muted-foreground mt-6">
                Don't have an account?{' '}
                <Link to="/signup" className="text-primary font-semibold hover:underline">
                  Sign Up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
};

export default Login;
