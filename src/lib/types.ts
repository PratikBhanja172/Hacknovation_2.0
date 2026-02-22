export type Role = 'patient' | 'doctor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  symptoms: string[];
  severity: 'low' | 'medium' | 'high' | 'emergency';
  preferredDate: string;
  preferredTime: string;
  doctorId: string;
  priorityScore: number;
  tokenNumber: number;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  estimatedWait: number; // minutes
  reason?: string;
  createdAt: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  availableFrom: string;
  availableTo: string;
  avgConsultTime: number; // minutes
  maxPatients: number;
  avatar?: string;
}

export interface QueueStats {
  totalPatients: number;
  avgWaitTime: number;
  emergencyCases: number;
  completedToday: number;
  doctorUtilization: number;
}
