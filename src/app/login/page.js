'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { setCredentials, selectAuth } from '@/lib/store';
import { apiService } from '@/lib/api';
import { validateEmail } from '@/lib/validation';
import { ShoppingBag, Loader2, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const dispatch = useDispatch();
  const { token } = useSelector(selectAuth);

  // Redirect if already logged in
  useEffect(() => {
    if (token) {
      router.push('/products');
    }
  }, [token, router]);

  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate email
    const validationError = validateEmail(email);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const { token } = await apiService.login(email);
      dispatch(setCredentials({ token, user: { email } }));
      router.push('/products');
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light via-primary-light to-primary-green/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-green to-primary-tan rounded-2xl flex items-center justify-center">
              <ShoppingBag className="w-8 h-8 text-white" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-primary text-center mb-2">
            Welcome Back
          </h1>
          <p className="text-primary-green text-center mb-8">
            Sign in to manage your products
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-primary mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(''); // Clear error on change
                }}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:outline-none transition-all ${
                  error
                    ? 'border-primary-red focus:ring-primary-red/20 focus:border-primary-red'
                    : 'border-gray-300 focus:ring-primary-green focus:border-transparent'
                }`}
                placeholder="you@example.com"
                disabled={loading}
                autoFocus
              />
            </div>

            {error && (
              <div className="bg-primary-red/10 border border-primary-red/20 rounded-lg p-3 flex items-center gap-2 text-primary-red text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email}
              className="w-full bg-primary-green text-white py-3 rounded-lg font-semibold hover:bg-primary-green/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-primary-green">
            <p>Use the email from your job application</p>
          </div>
        </div>
      </div>
    </div>
  );
}