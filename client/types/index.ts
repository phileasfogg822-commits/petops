export interface Doctor {
  id: string;
  name: string;
  email: string;
  specialization: string;
  clinicName: string;
  workingHours: string;
  contactInfo: string;
  photoUrl?: string;
}

export interface Pet {
  id: string;
  number: string;
  name: string;
  species: "dog" | "cat" | "bird" | "rabbit" | "other";
  breed: string;
  age: string;
  gender: "male" | "female";
  owner: string;
  ownerPhone: string;
  ownerEmail: string;
  lastVisit: string;
  medicalAlerts?: string[];
  photoUrl?: string;
}

export interface Appointment {
  id: string;
  petId: string;
  petName: string;
  petSpecies: string;
  ownerName: string;
  date: string;
  time: string;
  type: "checkup" | "vaccination" | "surgery" | "dental" | "emergency" | "followup";
  status: "scheduled" | "completed" | "cancelled" | "in_progress";
  notes?: string;
}

export interface CheckupAttachment {
  id: string;
  type: "image" | "video" | "xray" | "document" | "audio";
  uri: string;
  name: string;
}

export interface Checkup {
  id: string;
  petId: string;
  date: string;
  symptoms: string;
  diagnosis: string;
  notes: string;
  doctorId: string;
  attachments?: CheckupAttachment[];
}

export interface PrescriptionAttachment {
  id: string;
  type: "image" | "video" | "xray" | "document";
  uri: string;
  name: string;
}

export interface Prescription {
  id: string;
  petId: string;
  medicine: string;
  dosage: string;
  duration: string;
  instructions: string;
  date: string;
  attachments?: PrescriptionAttachment[];
}

export interface Reminder {
  id: string;
  petId: string;
  type: "vaccination" | "followup" | "medicine" | "checkup";
  title: string;
  dueDate: string;
  completed: boolean;
  notificationsEnabled: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  petId?: string;
}

export interface Conversation {
  id: string;
  customerName: string;
  petName: string;
  status: "in_progress" | "completed";
  category: "hot_lead" | "warm_lead" | "cold_lead";
  startTime: string;
  duration: string;
  messageCount: number;
  tags: string[];
  sentiment: "positive" | "neutral" | "urgent";
  lastMessage: string;
  messages: { role: string; content: string; timestamp: string }[];
}

export interface ReportsData {
  totalContacts: number;
  aiResponses: number;
  scheduledAppointments: number;
  hotLeads: number;
  warmLeads: number;
  coldLeads: number;
  returningCustomers: number;
  newCustomers: number;
  lostLeads: number;
  conversionRate: number;
  avgResponseTime: number;
  monthlyTrends: { month: string; contacts: number; conversions: number }[];
}
