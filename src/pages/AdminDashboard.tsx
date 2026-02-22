import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { DOCTORS } from '@/lib/mock-data';
import { getExplanation } from '@/lib/ai-engine';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'framer-motion';
import { Activity, LogOut, AlertTriangle, CheckCircle, XCircle, Brain, TrendingDown, Users, Clock, BarChart3 } from 'lucide-react';
import { Patient } from '@/lib/types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const waitTimeData = [
  { time: '9AM', before: 45, after: 28 },
  { time: '10AM', before: 60, after: 35 },
  { time: '11AM', before: 55, after: 30 },
  { time: '12PM', before: 70, after: 40 },
  { time: '1PM', before: 50, after: 25 },
  { time: '2PM', before: 65, after: 38 },
  { time: '3PM', before: 40, after: 22 },
  { time: '4PM', before: 35, after: 20 },
];

const utilizationData = DOCTORS.map(d => ({
  name: d.name.split(' ').pop(),
  utilization: 60 + Math.floor(Math.random() * 30),
}));

export default function AdminDashboard() {
  const { user, logout, patients, updatePatientStatus, getOptimizedQueue } = useApp();
  const [activeTab, setActiveTab] = useState('ai-prioritized');

  const pending = patients.filter(p => p.status === 'pending');
  const accepted = patients.filter(p => p.status === 'accepted');
  const rejected = patients.filter(p => p.status === 'rejected');
  const aiQueue = getOptimizedQueue();

  const renderPatientCard = (p: Patient, showActions = false) => (
    <motion.div key={p.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
      className={`glass-card p-4 mb-3 ${p.severity === 'emergency' ? 'border-l-4 border-l-emergency' : ''}`}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold">{p.name}</span>
            <span className="text-xs text-muted-foreground">Age {p.age}</span>
            <Badge className={p.severity === 'emergency' ? 'bg-emergency text-emergency-foreground' : p.severity === 'high' ? 'bg-warning text-warning-foreground' : 'bg-muted text-muted-foreground'}>
              {p.severity}
            </Badge>
            <span className="text-xs text-muted-foreground">Token #{p.tokenNumber}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">{p.symptoms.join(', ')} • {DOCTORS.find(d => d.id === p.doctorId)?.name}</p>
          <p className="text-xs text-muted-foreground mt-1">{p.preferredDate} at {p.preferredTime} • Score: <strong>{p.priorityScore}</strong> • Wait: {p.estimatedWait}m</p>
          {p.reason && <p className="text-xs text-destructive mt-1">{p.reason}</p>}
        </div>
        {showActions && (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="text-success border-success hover:bg-success hover:text-success-foreground" onClick={() => updatePatientStatus(p.id, 'accepted')}>
              <CheckCircle className="w-4 h-4 mr-1" /> Accept
            </Button>
            <Button size="sm" variant="outline" className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground" onClick={() => updatePatientStatus(p.id, 'rejected', 'Manually rejected by admin')}>
              <XCircle className="w-4 h-4 mr-1" /> Reject
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-7 h-7 text-primary" />
            <span className="text-xl font-display font-bold">MediCure</span>
            <Badge variant="secondary" className="ml-2">Admin</Badge>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:inline">{user?.name}</span>
            <Button variant="ghost" size="sm" onClick={logout}><LogOut className="w-4 h-4" /></Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Queue', value: patients.length, icon: <Users className="w-5 h-5" />, color: 'text-primary' },
            { label: 'Pending', value: pending.length, icon: <Clock className="w-5 h-5" />, color: 'text-warning' },
            { label: 'Emergency', value: patients.filter(p => p.severity === 'emergency').length, icon: <AlertTriangle className="w-5 h-5" />, color: 'text-emergency' },
            { label: 'Wait Reduction', value: '38%', icon: <TrendingDown className="w-5 h-5" />, color: 'text-success' },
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
            <h3 className="font-display font-semibold mb-1">Wait Time Reduction</h3>
            <p className="text-xs text-muted-foreground mb-4">Before AI vs After AI optimization</p>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={waitTimeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(210 20% 90%)" />
                <XAxis dataKey="time" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Area type="monotone" dataKey="before" stroke="hsl(0 84% 60%)" fill="hsl(0 84% 60% / 0.1)" name="Before AI" />
                <Area type="monotone" dataKey="after" stroke="hsl(175 50% 42%)" fill="hsl(175 50% 42% / 0.1)" name="After AI" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="glass-card p-6">
            <h3 className="font-display font-semibold mb-1">Doctor Utilization</h3>
            <p className="text-xs text-muted-foreground mb-4">Percentage of available slots filled</p>
            <div className="space-y-4 mt-2">
              {utilizationData.map(d => (
                <div key={d.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Dr. {d.name}</span><span className="font-medium">{d.utilization}%</span>
                  </div>
                  <div className="h-3 rounded-full bg-muted overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${d.utilization}%` }} transition={{ duration: 1, delay: 0.3 }}
                      className="h-full rounded-full gradient-primary" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6 bg-muted">
            <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
            <TabsTrigger value="accepted">Accepted ({accepted.length})</TabsTrigger>
            <TabsTrigger value="rejected">Rejected ({rejected.length})</TabsTrigger>
            <TabsTrigger value="ai-prioritized" className="flex items-center gap-1">
              <Brain className="w-4 h-4" /> AI-Prioritized
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            {pending.length === 0 ? <p className="text-muted-foreground text-center py-8">No pending requests</p> : pending.map(p => renderPatientCard(p, true))}
          </TabsContent>
          <TabsContent value="accepted">
            {accepted.length === 0 ? <p className="text-muted-foreground text-center py-8">No accepted patients</p> : accepted.map(p => renderPatientCard(p))}
          </TabsContent>
          <TabsContent value="rejected">
            {rejected.length === 0 ? <p className="text-muted-foreground text-center py-8">No rejected requests</p> : rejected.map(p => renderPatientCard(p))}
          </TabsContent>
          <TabsContent value="ai-prioritized">
            <div className="glass-card p-4 mb-4 bg-accent/50 border border-primary/20">
              <div className="flex items-center gap-2 mb-2">
                <Brain className="w-5 h-5 text-primary" />
                <h3 className="font-display font-semibold">Explainable AI Panel</h3>
              </div>
              <p className="text-sm text-muted-foreground">Queue is dynamically optimized based on symptom severity, patient age, emergency status, and predicted consultation times. Admin can override any AI decision.</p>
            </div>
            {aiQueue.map((p, i) => (
              <div key={p.id}>
                <div className="flex items-center gap-2 mb-1 ml-1">
                  <span className="text-xs font-medium text-primary">#{i + 1}</span>
                  <span className="text-xs text-muted-foreground italic">{getExplanation(p)}</span>
                </div>
                {renderPatientCard(p, p.status === 'pending')}
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
