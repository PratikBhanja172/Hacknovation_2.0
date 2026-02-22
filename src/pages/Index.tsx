import { useApp } from '@/context/AppContext';
import { Navigate } from 'react-router-dom';
import PatientDashboard from './PatientDashboard';
import DoctorDashboard from './DoctorDashboard';
import AdminDashboard from './AdminDashboard';
import LandingPage from './LandingPage';
import { Activity } from 'lucide-react';

const Index = () => {
  const { user, loading } = useApp();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Activity className="w-10 h-10 text-primary animate-pulse" />
      </div>
    );
  }

  if (!user) return <LandingPage />;
  if (user.role === 'patient') return <PatientDashboard />;
  if (user.role === 'doctor') return <DoctorDashboard />;
  if (user.role === 'admin') return <AdminDashboard />;

  return <LandingPage />;
};

export default Index;
