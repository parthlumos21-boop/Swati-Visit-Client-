export interface EnquiryFormData {
  full_name: string;
  company_name?: string;
  email?: string;
  phone: string;
  subject?: string;
  message?: string;
}

export interface DemoRequestFormData {
  full_name: string;
  company_name: string;
  email: string;
  phone: string;
  preferred_date: string;
  preferred_time: string;
  message?: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  success: boolean;
}
