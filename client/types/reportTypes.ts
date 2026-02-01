export type ClinicInfo = {
  name?: string;
  phone?: string;
  email?: string;
  location?: string;
  logo?: string; // base64 or text placeholder
};

export type PatientInfo = {
  ref?: string;
  ownerName?: string;
  phoneNumber?: string;
  email?: string;
  petName?: string;
  petSpecies?: string;
  petBreed?: string;
  petGender?: string;
  petDOB?: string;
  petWeight?: number | string;
  petNeutered?: boolean;
  microchipId?: string;
  allergies?: string[];
  insurance?: string;
};

export type Diagnosis = {
  summary?: string;
  // doctor-only fields intentionally omitted
};

export type Procedure = {
  name: string;
  description?: string;
};

export type Prescription = {
  medication: string;
  instructions?: string;
};

export type Vaccination = {
  name: string;
  route?: string;
};

export type Deworming = {
  product?: string;
  dose?: string;
};

export type PatientRecord = {
  clinic?: ClinicInfo;
  patient?: PatientInfo;
  reportDate?: string;
  diagnosis?: Diagnosis | null;
  procedures?: Procedure[];
  prescriptions?: Prescription[];
  vaccinations?: Vaccination[];
  deworming?: Deworming[];
};

export default PatientRecord;
