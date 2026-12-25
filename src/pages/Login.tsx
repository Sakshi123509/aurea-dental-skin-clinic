import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await signIn(email, password);
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    toast.success('Signed in');
    navigate('/dashboard');
  }

  return (
    <div className="min-h-screen bg-slate2 flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-subtle hover:text-teal-700 mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to website
        </Link>
        <div className="card p-8 sm:p-10">
          <div className="text-center mb-8">
            <span className="mx-auto h-12 w-12 rounded-xl bg-teal-700 text-white font-display font-extrabold text-xl flex items-center justify-center mb-4">A</span>
            <h1 className="font-display font-extrabold text-2xl text-navy-deep">Staff Sign In</h1>
            <p className="text-sm text-subtle mt-2">For clinic administrators, doctors and receptionists.</p>
          </div>
          <form onSubmit={onSubmit} className="space-y-5" noValidate>
            <div>
              <label htmlFor="l-email" className="label">Email</label>
              <input
                id="l-email"
                type="email"
                autoComplete="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="l-pass" className="label">Password</label>
              <input
                id="l-pass"
                type="password"
                autoComplete="current-password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="error-text" role="alert">{error}</p>}
            <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
