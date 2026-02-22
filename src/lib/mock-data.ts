import { Doctor, Patient } from './types';

export const DOCTORS: Doctor[] = [
  { id: 'd1', name: 'Dr. Sarah Chen', specialty: 'General Medicine', availableFrom: '09:00', availableTo: '17:00', avgConsultTime: 15, maxPatients: 20 },
  { id: 'd2', name: 'Dr. James Wilson', specialty: 'Cardiology', availableFrom: '08:00', availableTo: '16:00', avgConsultTime: 20, maxPatients: 15 },
  { id: 'd3', name: 'Dr. Priya Patel', specialty: 'Pediatrics', availableFrom: '09:00', availableTo: '18:00', avgConsultTime: 15, maxPatients: 22 },
  { id: 'd4', name: 'Dr. Michael Torres', specialty: 'Orthopedics', availableFrom: '10:00', availableTo: '17:00', avgConsultTime: 25, maxPatients: 12 },
];

export const INITIAL_PATIENTS: Patient[] = [
  { id: 'p1', name: 'Alice Johnson', age: 72, symptoms: ['chest pain', 'dizziness'], severity: 'emergency', preferredDate: '2026-02-22', preferredTime: '10:00', doctorId: 'd2', priorityScore: 92, tokenNumber: 1, status: 'accepted', estimatedWait: 0, createdAt: '2026-02-22T08:00:00' },
  { id: 'p2', name: 'Bob Smith', age: 34, symptoms: ['headache', 'nausea'], severity: 'low', preferredDate: '2026-02-22', preferredTime: '11:00', doctorId: 'd1', priorityScore: 28, tokenNumber: 4, status: 'pending', estimatedWait: 45, createdAt: '2026-02-22T08:15:00' },
  { id: 'p3', name: 'Clara Reyes', age: 4, symptoms: ['high fever', 'persistent cough'], severity: 'high', preferredDate: '2026-02-22', preferredTime: '09:30', doctorId: 'd3', priorityScore: 78, tokenNumber: 2, status: 'accepted', estimatedWait: 10, createdAt: '2026-02-22T08:05:00' },
  { id: 'p4', name: 'David Park', age: 45, symptoms: ['back pain'], severity: 'low', preferredDate: '2026-02-22', preferredTime: '14:00', doctorId: 'd4', priorityScore: 18, tokenNumber: 5, status: 'pending', estimatedWait: 60, createdAt: '2026-02-22T08:30:00' },
  { id: 'p5', name: 'Elena Volkov', age: 67, symptoms: ['breathing difficulty'], severity: 'high', preferredDate: '2026-02-22', preferredTime: '10:30', doctorId: 'd2', priorityScore: 82, tokenNumber: 3, status: 'accepted', estimatedWait: 20, createdAt: '2026-02-22T08:10:00' },
  { id: 'p6', name: 'Frank Liu', age: 29, symptoms: ['cold/flu', 'headache'], severity: 'low', preferredDate: '2026-02-22', preferredTime: '15:00', doctorId: 'd1', priorityScore: 15, tokenNumber: 6, status: 'pending', estimatedWait: 75, createdAt: '2026-02-22T09:00:00' },
];
