import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { User, Patient, Role } from '@/lib/types';
import { INITIAL_PATIENTS, DOCTORS } from '@/lib/mock-data';
import { sortQueueByPriority, calculatePriorityScore, estimateWaitTime, isWithinWorkingHours } from '@/lib/ai-engine';
import { supabase } from '@/integrations/supabase/client';
import type { Session } from '@supabase/supabase-js';

interface AppContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  patients: Patient[];
  logout: () => void;
  addPatient: (patient: Omit<Patient, 'id' | 'priorityScore' | 'tokenNumber' | 'status' | 'estimatedWait' | 'createdAt'>) => Patient;
  updatePatientStatus: (id: string, status: Patient['status'], reason?: string) => void;
  getOptimizedQueue: (doctorId?: string) => Patient[];
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);

  useEffect(() => {
    // Set up auth listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, sess) => {
      setSession(sess);
      if (sess?.user) {
        // Fetch role from user_roles using the security definer function
        const { data: roleData } = await supabase.rpc('get_user_role', { _user_id: sess.user.id });
        const role = (roleData as Role) || 'patient';
        setUser({
          id: sess.user.id,
          name: sess.user.user_metadata?.full_name || sess.user.email || '',
          email: sess.user.email || '',
          role,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    // THEN check existing session
    supabase.auth.getSession().then(async ({ data: { session: sess } }) => {
      setSession(sess);
      if (sess?.user) {
        const { data: roleData } = await supabase.rpc('get_user_role', { _user_id: sess.user.id });
        const role = (roleData as Role) || 'patient';
        setUser({
          id: sess.user.id,
          name: sess.user.user_metadata?.full_name || sess.user.email || '',
          email: sess.user.email || '',
          role,
        });
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  }, []);

  const addPatient = useCallback((data: Omit<Patient, 'id' | 'priorityScore' | 'tokenNumber' | 'status' | 'estimatedWait' | 'createdAt'>) => {
    const doctor = DOCTORS.find(d => d.id === data.doctorId);
    const priorityScore = calculatePriorityScore(data);
    const isOutsideHours = doctor && !isWithinWorkingHours(data.preferredTime, doctor);

    const newPatient: Patient = {
      ...data,
      id: `p-${Date.now()}`,
      priorityScore,
      tokenNumber: patients.length + 1,
      status: isOutsideHours ? 'rejected' : (data.severity === 'emergency' ? 'accepted' : 'pending'),
      estimatedWait: estimateWaitTime(patients.filter(p => p.doctorId === data.doctorId && p.status !== 'rejected' && p.status !== 'completed').length, doctor?.avgConsultTime || 15),
      createdAt: new Date().toISOString(),
      reason: isOutsideHours ? `Outside Dr. ${doctor?.name}'s working hours (${doctor?.availableFrom}–${doctor?.availableTo})` : undefined,
    };

    setPatients(prev => [...prev, newPatient]);
    return newPatient;
  }, [patients]);

  const updatePatientStatus = useCallback((id: string, status: Patient['status'], reason?: string) => {
    setPatients(prev => prev.map(p => p.id === id ? { ...p, status, reason } : p));
  }, []);

  const getOptimizedQueue = useCallback((doctorId?: string) => {
    let queue = patients.filter(p => p.status !== 'rejected' && p.status !== 'completed');
    if (doctorId) queue = queue.filter(p => p.doctorId === doctorId);
    return sortQueueByPriority(queue);
  }, [patients]);

  return (
    <AppContext.Provider value={{ user, session, loading, patients, logout, addPatient, updatePatientStatus, getOptimizedQueue }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
