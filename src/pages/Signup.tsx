import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Scissors } from 'lucide-react';
import Footer from '@/components/Footer';

const Signup = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'client' | 'admin'>('client');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    const { error } = await signUp(email, password, name, phone, role);
    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
      setTimeout(() => navigate('/'), 3000);
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-background">
        <div className="w-full max-w-md text-center animate-fade-in salon-card">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/15 mb-4">
            <span className="text-2xl text-primary">✓</span>
          </div>
          <h2 className="text-2xl font-display font-bold text-foreground">Account created successfully.</h2>
          <p className="text-muted-foreground mt-2">Please login. Redirecting...</p>
          <Link to="/" className="salon-btn-primary mt-6 inline-flex">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md animate-fade-in">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl salon-gradient mb-4 shadow-lg">
              <Scissors className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-display font-bold text-foreground">Create Account</h1>
            <p className="text-muted-foreground mt-1">Join Smart Salon today.</p>
          </div>

          <div className="salon-card">
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-3 rounded-xl bg-destructive/10 text-destructive text-sm font-medium">{error}</div>
              )}

              <div>
                <label className="salon-label">Full Name</label>
                <input type="text" className="salon-input mt-1.5" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>

              <div>
                <label className="salon-label">Email</label>
                <input type="email" className="salon-input mt-1.5" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>

              <div>
                <label className="salon-label">Phone Number</label>
                <input type="tel" className="salon-input mt-1.5" placeholder="+254 700 000000" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>

              <div>
                <label className="salon-label">Password</label>
                <input type="password" className="salon-input mt-1.5" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>

              {/* Role Selection */}
              <div>
                <label className="salon-label">Select Role</label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => setRole('client')}
                    className={`rounded-xl border-2 p-3 text-sm font-semibold transition-all duration-200 ${role === 'client' ? 'border-primary bg-primary/10 text-primary shadow-md' : 'border-border text-muted-foreground hover:border-primary/40'}`}
                  >
                    Client
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`rounded-xl border-2 p-3 text-sm font-semibold transition-all duration-200 ${role === 'admin' ? 'border-primary bg-primary/10 text-primary shadow-md' : 'border-border text-muted-foreground hover:border-primary/40'}`}
                  >
                    Admin
                  </button>
                </div>
              </div>

              <div>
                <label className="salon-label">Repeat Password</label>
                <input type="password" className="salon-input mt-1.5" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
              </div>

              <button type="submit" className="salon-btn-primary w-full" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-6">
              Already have an account?{' '}
              <Link to="/" className="text-primary font-semibold hover:underline">Sign In</Link>
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Signup;
