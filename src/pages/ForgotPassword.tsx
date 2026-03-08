import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Scissors } from 'lucide-react';
import Footer from '@/components/Footer';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await resetPassword(email);
    if (error) {
      setError(error.message);
    } else {
      setSent(true);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md animate-fade-in">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl salon-gradient mb-4 shadow-lg">
              <Scissors className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-display font-bold text-foreground">Reset Password</h1>
            <p className="text-muted-foreground mt-1">We'll send you a reset link.</p>
          </div>

          <div className="salon-card">
            {sent ? (
              <div className="text-center py-4">
                <p className="text-foreground font-semibold">Check your email!</p>
                <p className="text-muted-foreground text-sm mt-2">We've sent a password reset link to {email}</p>
                <Link to="/" className="salon-btn-primary mt-6 inline-flex">Back to Login</Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="p-3 rounded-xl bg-destructive/10 text-destructive text-sm font-medium">{error}</div>
                )}
                <div>
                  <label className="salon-label">Email</label>
                  <input type="email" className="salon-input mt-1.5" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <button type="submit" className="salon-btn-primary w-full" disabled={loading}>
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
            )}

            <p className="text-center text-sm text-muted-foreground mt-6">
              <Link to="/" className="text-primary font-semibold hover:underline">Back to Login</Link>
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ForgotPassword;
