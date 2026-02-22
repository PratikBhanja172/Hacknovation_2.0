import { useApp } from '@/context/AppContext';
import { DOCTORS } from '@/lib/mock-data';
import { getExplanation } from '@/lib/ai-engine';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Activity, LogOut, AlertTriangle, Clock, Users, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const PIE_COLORS = ['hsl(210 80% 45%)', 'hsl(175 50% 42%)', 'hsl(38 92% 50%)', 'hsl(0 84% 60%)'];

export default function DoctorDashboard() {
  const { user, logout, getOptimizedQueue, patients } = useApp();
  // Simulate doctor is first doctor for demo
  const doctor = DOCTORS[0];
  const queue = getOptimizedQueue(doctor.id);
  const allForDoctor = patients.filter(p => p.doctorId === doctor.id);

  const stats = {
    total: allForDoctor.length,
    pending: allForDoctor.filter(p => p.status === 'pending').length,
    accepted: allForDoctor.filter(p => p.status === 'accepted').length,
    emergency: allForDoctor.filter(p => p.severity === 'emergency').length,
    avgWait: Math.round(allForDoctor.reduce((s, p) => s + p.estimatedWait, 0) / (allForDoctor.length || 1)),
  };

  const hourlyData = Array.from({ length: 8 }, (_, i) => {
    const hour = 9 + i;
    const count = allForDoctor.filter(p => parseInt(p.preferredTime) === hour).length;
    return { time: `${hour}:00`, patients: count + Math.floor(Math.random() * 2) };
  });

  const severityData = [
    { name: 'Low', value: allForDoctor.filter(p => p.severity === 'low').length || 1 },
    { name: 'Medium', value: allForDoctor.filter(p => p.severity === 'medium').length || 1 },
    { name: 'High', value: allForDoctor.filter(p => p.severity === 'high').length || 1 },
    { name: 'Emergency', value: allForDoctor.filter(p => p.severity === 'emergency').length || 1 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-7 h-7 text-primary" />
            <span className="text-xl font-display font-bold">MediCure</span>
            <Badge variant="secondary" className="ml-2">Doctor</Badge>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:inline">{doctor.name}</span>
            <Button variant="ghost" size="sm" onClick={logout}><LogOut className="w-4 h-4" /></Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Patients', value: stats.total, icon: <Users className="w-5 h-5" />, color: 'text-primary' },
            { label: 'Pending', value: stats.pending, icon: <Clock className="w-5 h-5" />, color: 'text-warning' },
            { label: 'Emergency', value: stats.emergency, icon: <AlertTriangle className="w-5 h-5" />, color: 'text-emergency' },
            { label: 'Avg Wait', value: `${stats.avgWait}m`, icon: <BarChart3 className="w-5 h-5" />, color: 'text-secondary' },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="stat-card">
              <div className={`flex items-center gap-2 mb-2 ${s.color}`}>{s.icon}<span className="text-sm font-medium">{s.label}</span></div>
              <p className="text-3xl font-display font-bold">{s.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="glass-card p-6">
            <h3 className="font-display font-semibold mb-4">Hourly Patient Load</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(210 20% 90%)" />
                <XAxis dataKey="time" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="patients" fill="hsl(210 80% 45%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="glass-card p-6">
            <h3 className="font-display font-semibold mb-4">Severity Distribution</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={severityData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {severityData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Queue */}
        <h2 className="text-xl font-display font-bold mb-4">Optimized Patient Queue</h2>
        <div className="space-y-3">
          {queue.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              className={`glass-card p-4 flex flex-col sm:flex-row sm:items-center gap-3 ${p.severity === 'emergency' ? 'border-l-4 border-l-emergency pulse-emergency' : ''}`}>
              <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
                {i + 1}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{p.name}</span>
                  <span className="text-xs text-muted-foreground">Age {p.age}</span>
                  {p.severity === 'emergency' && <Badge className="bg-emergency text-emergency-foreground">EMERGENCY</Badge>}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{p.symptoms.join(', ')}</p>
                <p className="text-xs text-muted-foreground italic mt-1">AI: {getExplanation(p)}</p>
              </div>
              <div className="text-right text-sm">
                <p className="font-medium">Score: {p.priorityScore}</p>
                <p className="text-muted-foreground">{p.preferredTime} • #{p.tokenNumber}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
