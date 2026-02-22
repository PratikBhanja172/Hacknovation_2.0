import { Patient, Doctor } from './types';

const SYMPTOM_SEVERITY: Record<string, number> = {
  'chest pain': 95, 'breathing difficulty': 90, 'severe bleeding': 92,
  'unconsciousness': 98, 'stroke symptoms': 96, 'heart attack': 99,
  'high fever': 60, 'persistent cough': 40, 'headache': 30,
  'abdominal pain': 55, 'fracture': 70, 'allergic reaction': 75,
  'dizziness': 45, 'nausea': 35, 'back pain': 25, 'skin rash': 20,
  'cold/flu': 15, 'routine checkup': 5, 'follow-up': 10,
  'joint pain': 28, 'eye infection': 32, 'ear pain': 30,
};

export function calculatePriorityScore(patient: Omit<Patient, 'priorityScore' | 'tokenNumber' | 'status' | 'estimatedWait' | 'id' | 'createdAt'>): number {
  let score = 0;

  // Age factor (children and elderly get higher priority)
  if (patient.age < 5) score += 25;
  else if (patient.age < 12) score += 15;
  else if (patient.age > 70) score += 20;
  else if (patient.age > 60) score += 12;

  // Symptom severity
  const maxSymptomScore = Math.max(
    ...patient.symptoms.map(s => SYMPTOM_SEVERITY[s.toLowerCase()] || 20)
  );
  score += maxSymptomScore * 0.6;

  // Severity multiplier
  const severityMultiplier = { low: 1, medium: 1.3, high: 1.6, emergency: 2.0 };
  score *= severityMultiplier[patient.severity];

  return Math.min(Math.round(score), 100);
}

export function estimateWaitTime(position: number, avgConsultTime: number): number {
  return position * avgConsultTime + Math.floor(Math.random() * 5);
}

export function sortQueueByPriority(patients: Patient[]): Patient[] {
  return [...patients].sort((a, b) => {
    if (a.severity === 'emergency' && b.severity !== 'emergency') return -1;
    if (b.severity === 'emergency' && a.severity !== 'emergency') return 1;
    return b.priorityScore - a.priorityScore;
  });
}

export function isWithinWorkingHours(time: string, doctor: Doctor): boolean {
  return time >= doctor.availableFrom && time <= doctor.availableTo;
}

export function getExplanation(patient: Patient): string {
  const reasons: string[] = [];
  if (patient.severity === 'emergency') reasons.push('Emergency case — immediate attention required');
  if (patient.age < 5) reasons.push('Pediatric patient (under 5 years)');
  else if (patient.age > 70) reasons.push('Elderly patient (over 70 years)');
  if (patient.priorityScore > 80) reasons.push('High symptom severity detected');
  else if (patient.priorityScore > 50) reasons.push('Moderate symptom severity');
  if (reasons.length === 0) reasons.push('Standard priority — scheduled in order');
  return reasons.join(' • ');
}

export const AVAILABLE_SYMPTOMS = Object.keys(SYMPTOM_SEVERITY);
