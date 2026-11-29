export const LEAD_STATUSES = [
  "New",
  "Contacted",
  "Interested",
  "Follow-up Required",
  "Converted",
  "Not Interested",
  "Lost",
];

export const LEAD_SOURCES = [
  "Website Enquiry",
  "WhatsApp",
  "Facebook Ads",
  "Instagram",
  "Google Ads",
  "Referral",
  "Excel Import",
  "Manual Entry",
  "Other",
];

export const CALL_OUTCOMES = [
  "Connected",
  "Not Answered",
  "Busy",
  "Switched Off",
  "Invalid Number",
  "Call Back Requested",
];

export const CRM_IMPORT_FIELDS = [
  { key: "fullname", label: "Customer Name", required: true },
  { key: "mobile", label: "Mobile Number", required: true },
  { key: "alternateMobile", label: "Alternate Mobile", required: false },
  { key: "email", label: "Email", required: false },
  { key: "city", label: "City", required: false },
  { key: "state", label: "State", required: false },
  { key: "address", label: "Address", required: false },
  { key: "interestedProduct", label: "Product Interested In", required: false },
  { key: "source", label: "Lead Source", required: false },
  { key: "notes", label: "Notes", required: false },
];
