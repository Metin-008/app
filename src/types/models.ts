export type UserRole = 'patient' | 'doctor' | 'admin';
export type UserStatus = 'active' | 'pending' | 'blocked';
export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

export interface PatientProfile {
  patientId: string;
  birthDate: string;
  bloodType: string;
  allergies: string[];
}

export interface DoctorProfile {
  doctorId: string;
  departmentId: string;
  licenseNumber: string;
  experienceYears: number;
  roomNumber: string;
  slotDuration: number;
  workingHours: Record<string, unknown>;
  currentQueueNumber: number;
  education?: string;
  bio?: string;
  clinicName?: string;
  clinicAddress?: string;
  languages?: string[];
  consultationModes?: ('clinic' | 'online')[];
  acceptingNewPatients?: boolean;
  avatarUrl?: string;
  credentials?: { name: string; url: string; type: string; uploadedAt: string }[];
}
export interface Appointment {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  queueNumber: number;
  complaint: string;
  doctorNote: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';
  mode: 'clinic' | 'online';
  diagnosis?: string;
  prescription?: string;
  vitalSigns?: {
    bloodPressure?: string;
    pulse?: string;
    temperature?: string;
    weight?: string;
  };
  requestedTests?: string;
  followUpDate?: string;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DoctorSchedule {
  doctorId: string;
  workingHours: Record<string, { active: boolean; start: string; end: string }>;
  slotDuration: number;
  breakEnabled: boolean;
  breakStart: string;
  breakEnd: string;
  vacations: { start: string; end: string }[];
  updatedAt: string;
}

export interface DoctorService {
  serviceId: string;
  doctorId: string;
  name: string;
  price: number;
  duration: number;
  active: boolean;
  mode: 'clinic' | 'online';
}
