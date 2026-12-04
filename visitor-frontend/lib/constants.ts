export const SITE_CONFIG = {
  name: "Swati Visitor",
  tagline: "Enterprise Visitor Management for Swati Switchgears",
  description: "Seamless guest check-in, contractor pass issuance, and visit tracking for Swati Switchgears industrial facilities.",
  company: "Swati Switchgears Pvt. Ltd.",
  brandWordmark: "SWATI",
  brandSubtext: "Switchgears (India) Pvt. Ltd.",
  crmLoginUrl: process.env.NEXT_PUBLIC_CRM_LOGIN_URL || "https://crm.swaticrm.com/login",
  supportEmail: "sales@swatiswitchgears.com",
  supportPhone: "+91 (0265) 263-8000",
  address: "Swati Switchgears (India) Pvt Ltd, 36 Subhlaxmi Industrial Estate, Vil Moraiya, Changodar, Ahmedabad, Gujarat 382213, India",
  addressMapUrl:
    "https://www.google.com/maps/place/Swati+Switchgears+(India)+Pvt+Ltd/@22.9173908,72.4323044,17z/data=!3m1!4b1!4m6!3m5!1s0x395e90dbaaaaaaa3:0xe73fbe741ca5643e!8m2!3d22.9173859!4d72.4371753!16s%2Fg%2F11bxg02_sg?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D",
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
    panelBadge: "33KV INDOOR HT PANEL",
    panelImageSrc: "/images/swati-panel-tablet.png",
    panelImageAlt: "Swati 33KV INDOOR HT PANEL",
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

export const ADMIN_LOGIN_CONTENT = {
  logoSrc: "/images/swati-emblem.png",
  logoAlt: "Swati Switchgears (India) Pvt. Ltd. Emblem",
  heading: "Sign In to Swati",
  subtitle: "Access your admin or user portal",
  backLabel: "← Back to Home",
  backHref: "/",
} as const;

export const ACCOUNT_WORKFLOW_STEPS = [
  { id: 1, key: "account", title: "Account Basic Details", subtitle: "Account, customer & project details" },
  { id: 2, key: "contacts", title: "Contacts", subtitle: "Key stakeholders & contacts" },
] as const;

export const ACCOUNT_VERTICALS = [
  "Swati",
  "Lumos",
] as const;

export const ACCOUNT_SOURCES = [
  "Direct Inquiry",
  "Walk-in Client",
  "Consultant / Architect",
  "Existing Client Reference",
  "Website / Portal",
  "Exhibition / Trade Show",
  "Tender / Bid",
] as const;

export const CUSTOMER_TYPES = [
  "Existing Customer",
  "New Customer",
  "Potential Customer",
  "OEM / Panel Builder",
  "EPC Contractor",
  "Builder / Developer",
  "Government / PSU",
] as const;

export const INDUSTRY_TYPES = [
  "AGRICULTURE & FOOD",
  "AUTOMATION",
  "AUTOMOBILE",
  "CERAMIC & TILES",
  "CONSULTANT",
  "CONTRACTOR",
  "DAIRY",
  "DATA CENTER",
  "ENERGY",
  "ENGINEERING",
  "FERTILIZER",
  "GOVERNMENT",
  "HOTELS & HOSPITAL",
  "INFRASTRUCTURE",
  "INSTITUTES",
  "IT / COMMERCIAL",
  "OIL & GAS",
  "OTHER",
  "PAINT / CHEMICAL",
  "PAPER, PRINTING & PACKAGING",
  "PHARMACEUTICAL & HEALTH CARE",
  "PORTS / AIR PORTS",
  "POWER GENERATION",
  "POWER SECTOR",
  "RESIDENTIAL",
  "SIEMENS",
  "SOLAR",
  "STEEL / METAL/TUBE/GLASS",
  "TEXTILE",
  "WATER SAGMENT",
] as const;

export const INDIAN_STATES = [
  "Gujarat",
  "Maharashtra",
  "Rajasthan",
  "Madhya Pradesh",
  "Delhi NCR",
  "Karnataka",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Haryana",
  "Punjab",
  "West Bengal",
  "Andhra Pradesh",
  "Kerala",
  "Other",
] as const;

export const CURRENCY_OPTIONS = [
  "INR",
  "USD",
  "EUR",
  "GBP",
  "AED",
] as const;

export const PRODUCT_CATEGORIES = [
  "33KV Indoor HT Panel",
  "11KV VCB HT Panel",
  "PCC & MCC Panels",
  "Compact Substation (CSS)",
  "APFC & Harmonic Filter Panel",
  "PLC / SCADA Automation",
  "Busduct & Rising Mains",
] as const;

export const DEAL_TYPES = [
  "New Project",
  "Expansion / Retrofit",
  "Repeat Order",
  "Annual Maintenance (AMC)",
  "Spares & Service",
] as const;

export const QUOTATION_STATUS_OPTIONS = [
  "Old",
  "New",
] as const;

export const ORDER_STATUS_OPTIONS = [
  "Old",
  "New",
] as const;

export const ACCOUNT_STATUS_OPTIONS = [
  "New",
  "Priority 1",
  "Priority 2",
  "Follow-Up",
  "Technical Offer",
  "Commercial Offer",
  "Quotation Sent",
  "Quote Revision",
  "Not Quoted",
  "Convert To PO",
  "Rejected",
] as const;

export const CONTACT_TYPES = [
  "Decision Maker",
  "Technical / Engineering",
  "Procurement / Purchase",
  "Project Manager",
  "Accounts / Finance",
  "Site Engineer",
] as const;
