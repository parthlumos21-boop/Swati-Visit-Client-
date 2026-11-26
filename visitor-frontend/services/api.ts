import { EnquiryFormData, DemoRequestFormData } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function submitEnquiry(data: EnquiryFormData) {
  const response = await fetch(`${API_BASE_URL}/api/v1/enquiries`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const resData = await response.json();
  if (!response.ok) {
    throw new Error(resData?.detail || "Failed to submit enquiry. Please verify your details.");
  }
  return resData;
}

export async function submitDemoRequest(data: DemoRequestFormData) {
  const response = await fetch(`${API_BASE_URL}/api/v1/demo-requests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const resData = await response.json();
  if (!response.ok) {
    throw new Error(resData?.detail || "Failed to submit demo request. Please verify your details.");
  }
  return resData;
}

export async function checkApiHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/health`, {
      method: "GET",
      cache: "no-store",
    });
    return await response.json();
  } catch (err) {
    return { status: "offline", error: String(err) };
  }
}
