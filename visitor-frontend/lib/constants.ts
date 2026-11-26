export const SITE_CONFIG = {
  name: "Swati Visitor",
  tagline: "Enterprise Visitor Management for Swati Switchgears",
  description: "Seamless guest check-in, contractor pass issuance, and visit tracking for Swati Switchgears industrial facilities.",
  company: "Swati Switchgears Pvt. Ltd.",
  crmLoginUrl: process.env.NEXT_PUBLIC_CRM_LOGIN_URL || "https://crm.swaticrm.com/login",
  supportEmail: "sales@swatiswitchgears.com",
  supportPhone: "+91 (0265) 263-8000",
  address: "Plot No. 128/A, GIDC Industrial Estate, Makarpura, Vadodara - 390010, Gujarat, India",
};

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/features" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "New Guest", href: "/admin/form" },
];

export const VISITOR_MODULES = [
  {
    id: "guest-pass",
    title: "Digital Guest Pass",
    description: "Instant paperless guest badge generation with host notification and verification.",
    icon: "Building2",
    badge: "Gate Control",
  },
  {
    id: "contractor-checkin",
    title: "Contractor & Vendor Entry",
    description: "Structured pass generation for EPC contractors, delivery drivers, and service personnel.",
    icon: "Users",
    badge: "Facility Access",
  },
  {
    id: "host-notifications",
    title: "Instant Host Alerts",
    description: "Automated alert sent to the host department when a visitor arrives at the security gate.",
    icon: "BellRing",
    badge: "Real-time Notification",
  },
  {
    id: "safety-compliance",
    title: "Safety & Compliance Audit",
    description: "Mandatory PPE declarations, emergency guidelines acknowledgment, and visit logs.",
    icon: "FileSpreadsheet",
    badge: "Safety Standard",
  },
  {
    id: "visit-analytics",
    title: "Visitor Analytics & Reports",
    description: "Comprehensive history of daily guest footfall, peak visit hours, and vendor logs.",
    icon: "BarChart3",
    badge: "Intelligence",
  },
  {
    id: "pre-registration",
    title: "Express Pre-Registration",
    description: "Pre-register expected clients or auditors ahead of time for rapid entry clearance.",
    icon: "TrendingUp",
    badge: "Zero Waiting Time",
  },
];

// Alias for backwards compatibility
export const CRM_MODULES = VISITOR_MODULES;
