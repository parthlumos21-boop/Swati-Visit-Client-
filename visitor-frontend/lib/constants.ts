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

export const EMPLOYEE_DEPARTMENTS = [
  "Director",
  "Sales",
  "Engineering",
  "Automation & Panels",
  "Management & Technical",
  "Client Relations",
  "Other",
] as const;

export const DEFAULT_EMPLOYEE_DEPARTMENT = "Sales";

export const HERO_CONTENT = {
  headingLine1: "Powering Industries",
  headingLine2: "with Engineering Excellence",
  subtitle:
    "Beautifully connected. A premium architectural and engineering experience with smart electrical distribution and visitor automation.",
  primaryCta: {
    label: "Get Started",
    href: "/admin/form",
  },
  secondaryCta: {
    label: "Permanent QR Code",
  },
  plantImage: {
    src: "/images/swati-plant-studio.jpg",
    alt: "Swati Switchgears (India) Pvt. Ltd. Manufacturing Plant",
  },
  tabletMockup: {
    splashEmblemSrc: "/images/swati-emblem.png",
    splashEmblemAlt: "Swati Switchgears Emblem",
    brandName: "SWATI",
    brandSubtext: "Switchgears (India) Pvt. Ltd.",
    panelBadge: "11KV 800A VCB HT Lineup",
    panelImageSrc: "/images/swati-panel-hd.png",
    panelImageAlt: "Swati 11KV 800A VCB HT Switchgear Panel Lineup",
    panelFooter: "11KV HT Distribution",
    frameOverlaySrc: "/images/tablet-frame-overlay.png",
    frameOverlayAlt: "Swati Tablet Display Bezel",
  },
} as const;

export const VISITOR_QR_CONFIG = {
  companyName: "Swati Switchgears (India) Pvt. Ltd.",
  title: "Visitor Registration QR Code",
  subtitle: "Scan with any mobile camera to open the Guest & Visitor Registration Form",
  logoSrc: "/images/swati-emblem.png",
  logoAlt: "Swati Switchgears (India) Pvt. Ltd. Logo",
  targetPath: "/admin/form",
  downloadFileName: "swati-visitor-form-qr.png",
  downloadLabel: "Download PNG",
  printLabel: "Print QR",
} as const;

export const APPOINTMENT_TIME_SLOTS = [
  "09:00 AM",
  "09:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "01:00 PM",
  "02:00 PM",
  "02:30 PM",
  "03:00 PM",
  "03:30 PM",
  "04:00 PM",
  "04:30 PM",
  "05:00 PM",
  "05:30 PM",
  "06:00 PM",
] as const;

export const APPOINTMENT_STATUS_OPTIONS = [
  "Scheduled",
  "Completed",
  "Rescheduled",
  "Cancelled",
] as const;
