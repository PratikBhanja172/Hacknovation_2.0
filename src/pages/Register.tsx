import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Activity, UserPlus, Users, Stethoscope, Shield } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';

const ROLES = [
  { value: 'patient', label: 'Patient', icon: <Users className="w-5 h-5" />, desc: 'Book appointments & track queue' },
  { value: 'doctor', label: 'Doctor', icon: <Stethoscope className="w-5 h-5" />, desc: 'Manage schedule & patients' },
  { value: 'admin', label: 'Admin', icon: <Shield className="w-5 h-5" />, desc: 'AI control panel & analytics' },
];

export default function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('patient');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { toast } = useToast();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast({ title: 'Password too short', description: 'Minimum 6 characters required.', variant: 'destructive' });
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, role },
        emailRedirectTo: window.location.origin,
      },
    });
    setLoading(false);
    if (error) {
      toast({ title: 'Registration failed', description: error.message, variant: 'destructive' });
    } else {
      setSuccess(true);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-8 max-w-md w-full text-center">
          <Activity className="w-12 h-12 text-primary mx-auto mb-4" />
          <h2 className="text-xl font-display font-semibold mb-2">Check your email</h2>
          <p className="text-muted-foreground mb-4">We've sent a confirmation link to <strong>{email}</strong>. Please verify your email to sign in.</p>
          <Link to="/login"><Button variant="outline">Back to Login</Button></Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8 max-w-md w-full">
        <div className="flex items-center gap-2 justify-center mb-8">
          <Activity className="w-8 h-8 text-primary" />
          <span className="text-2xl font-display font-bold">MediCure</span>
        </div>

        <h2 className="text-xl font-display font-semibold text-center mb-6">Create your account</h2>

        {/* Role selector */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {ROLES.map(r => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRole(r.value)}
              className={`p-3 rounded-xl border-2 text-center transition-all ${
                role === r.value
                  ? 'border-primary bg-accent text-accent-foreground'
                  : 'border-border hover:border-primary/30'
              }`}
            >
              <div className="flex justify-center mb-1">{r.icon}</div>
              <span className="text-sm font-medium">{r.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <Label htmlFor="fullName">Full Name</Label>
            <Input id="fullName" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Dr. Jane Smith" required />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          <Button type="submit" className="w-full gradient-primary text-primary-foreground" disabled={loading}>
            <UserPlus className="w-4 h-4 mr-2" /> {loading ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link to="/login" className="text-primary hover:underline">Sign In</Link>
        </p>
      </motion.div>
    </div>
  );
}
