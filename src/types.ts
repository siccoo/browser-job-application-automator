export interface CandidateProfile {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedIn: string;
  github: string;
  portfolio: string;
}

export interface FormFieldInfo {
  selector: string;
  label: string;
  type: string;
  name: string;
  autocomplete?: string;
}

export interface FormAnalysis {
  fields: FormFieldInfo[];
  detectedAt: number;
  pageTitle: string;
  url: string;
}

export interface ApplicationState {
  status: "ready" | "filled" | "submitted";
  lastFilledAt?: number;
  pageUrl?: string;
}
