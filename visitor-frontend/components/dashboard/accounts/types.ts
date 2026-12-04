export interface AccountContactItem {
  id: string;
  contact_name: string;
  designation: string;
  mobile_number: string;
  email: string;
  department: string;
  contact_type: string;
}

export interface AccountFormData {
  is_existing_customer: boolean;
  existing_account_id: string;
  account_name: string;
  account_date: string;
  vertical_name: string;
  account_source: string;
  account_source_id: number | null;
  account_owner: string;
  state: string;
  industry_type: string;
  industry_type_id: number | null;
  inquiry_ref_no: string;
  inquiry_ref_date: string;
  remark: string;
  address: string;
  customer_name: string;
  customer_type: string;
  consultant_ar_name: string;
  customer_ref_no: string;
  customer_ref_date: string;
  gstin: string;
  job_number: string;
  expected_closure_date: string;
  quotation_status: string;
  order_status: string;
  project_name: string;
  deal_date: string;
  deal_owner: string;
  pmc_name: string;
  project_description: string;
  project_address: string;
  project_city: string;
  po_value: string;
  deal_value: string;
  currency: string;
  probability: number;
  product_category: string;
  deal_type: string;
  contacts: AccountContactItem[];
}

export interface ExistingAccountRecord {
  id: string;
  account_no: string;
  account_name: string;
  vertical_name?: string;
  account_source?: string;
  account_source_id?: number | null;
  account_owner?: string;
  state?: string;
  industry_type?: string;
  industry_type_id?: number | null;
  address?: string;
  customer_name?: string;
  customer_type?: string;
  consultant_ar_name?: string;
  gstin?: string;
  contacts?: AccountContactItem[];
}

export type AccountFieldErrors = Partial<Record<keyof AccountFormData, string>>;
