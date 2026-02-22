import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { DOCTORS } from '@/lib/mock-data';
import { AVAILABLE_SYMPTOMS, getExplanation } from '@/lib/ai-engine';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Activity, Clock, LogOut, Plus, AlertTriangle, CheckCircle, XCircle, Brain } from 'lucide-react';
import { Patient } from '@/lib/types';

export default function PatientDashboard() {
  const { user, logout, addPatient, patients } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [age, setAge] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [severity, setSeverity] = useState<Patient['severity']>('medium');
  const [date, setDate] = useState('2026-02-22');
  const [time, setTime] = useState('10:00');
  const [doctorId, setDoctorId] = useState(DOCTORS[0].id);
  const [lastBooking, setLastBooking] = useState<Patient | null>(null);

  const myPatients = patients.filter(p => p.name === user?.name);

  const handleBook = () => {
    if (!name || !age || selectedSymptoms.length === 0) return;
    const result = addPatient({
      name, age: parseInt(age), symptoms: selectedSymptoms,
      severity, preferredDate: date, preferredTime: time, doctorId
    });
    setLastBooking(result);
    setShowForm(false);
    setSelectedSymptoms([]);
    setAge('');
  };

  const toggleSymptom = (s: string) => {
    setSelectedSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };

  const statusColor = (s: Patient['status']) => {
    switch (s) {
      case 'accepted': return 'bg-success text-success-foreground';
      case 'rejected': return 'bg-destructive text-destructive-foreground';
      case 'completed': return 'bg-muted text-muted-foreground';
      default: return 'bg-warning text-warning-foreground';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-7 h-7 text-primary" />
            <span className="text-xl font-display font-bold">MediCure</span>
            <Badge variant="secondary" className="ml-2">Patient</Badge>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:inline">Welcome, {user?.name}</span>
            <Button variant="ghost" size="sm" onClick={logout}><LogOut className="w-4 h-4" /></Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Last Booking Result */}
        {lastBooking && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className={`glass-card p-6 mb-8 border-l-4 ${lastBooking.status === 'rejected' ? 'border-l-destructive' : 'border-l-success'}`}>
            <div className="flex items-start gap-3">
              {lastBooking.status === 'rejected' ? <XCircle className="w-6 h-6 text-destructive" /> : <CheckCircle className="w-6 h-6 text-success" />}
              <div>
                <h3 className="font-display font-semibold text-lg">
                  {lastBooking.status === 'rejected' ? 'Booking Rejected' : 'Booking Confirmed'}
                </h3>
                {lastBooking.reason && <p className="text-sm text-muted-foreground mt-1">{lastBooking.reason}</p>}
                <div className="flex flex-wrap gap-4 mt-3 text-sm">
                  <span className="flex items-center gap-1"><Brain className="w-4 h-4 text-primary" /> Priority Score: <strong>{lastBooking.priorityScore}</strong></span>
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-secondary" /> Est. Wait: <strong>{lastBooking.estimatedWait} min</strong></span>
                  <span>Token: <strong>#{lastBooking.tokenNumber}</strong></span>
                </div>
                <p className="text-xs text-muted-foreground mt-2 italic">AI: {getExplanation(lastBooking)}</p>
              </div>
            </div>
            <button onClick={() => setLastBooking(null)} className="text-xs text-muted-foreground mt-2 hover:text-foreground">Dismiss</button>
          </motion.div>
        )}

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-display font-bold">My Appointments</h1>
          <Button onClick={() => setShowForm(!showForm)} className="gradient-primary text-primary-foreground">
            <Plus className="w-4 h-4 mr-2" /> Book Appointment
          </Button>
        </div>

        {/* Booking Form */}
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="glass-card p-6 mb-8">
            <h2 className="font-display font-semibold text-lg mb-4">New Appointment</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div><Label>Name</Label><Input value={name} onChange={e => setName(e.target.value)} /></div>
              <div><Label>Age</Label><Input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="25" /></div>
              <div>
                <Label>Preferred Date</Label>
                <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
              </div>
              <div>
                <Label>Preferred Time</Label>
                <Input type="time" value={time} onChange={e => setTime(e.target.value)} />
              </div>
              <div>
                <Label>Doctor</Label>
                <Select value={doctorId} onValueChange={setDoctorId}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {DOCTORS.map(d => <SelectItem key={d.id} value={d.id}>{d.name} — {d.specialty}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Severity</Label>
                <Select value={severity} onValueChange={v => setSeverity(v as Patient['severity'])}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="emergency">🚨 Emergency</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="mb-4">
              <Label>Symptoms (select all that apply)</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {AVAILABLE_SYMPTOMS.map(s => (
                  <button key={s} onClick={() => toggleSymptom(s)} className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${selectedSymptoms.includes(s) ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border hover:border-primary/50'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <Button onClick={handleBook} className="gradient-primary text-primary-foreground" disabled={!name || !age || selectedSymptoms.length === 0}>
              Submit Booking
            </Button>
          </motion.div>
        )}

        {/* My Appointments */}
        <div className="space-y-4">
          {myPatients.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <Clock className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No appointments yet. Book your first appointment!</p>
            </div>
          ) : myPatients.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold">{p.preferredDate} at {p.preferredTime}</span>
                  {p.severity === 'emergency' && <AlertTriangle className="w-4 h-4 text-emergency" />}
                  <Badge className={statusColor(p.status)}>{p.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {DOCTORS.find(d => d.id === p.doctorId)?.name} • Token #{p.tokenNumber} • Priority: {p.priorityScore}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Symptoms: {p.symptoms.join(', ')}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">Est. Wait: {p.estimatedWait} min</p>
              </div>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
