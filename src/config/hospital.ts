/**
 * 🏥 Raahat Hospital & Research Centre - Central Configuration
 *
 * Edit this file to update hospital phone numbers, addresses, OPD timings,
 * emergency contacts, bank details, or consultation fees across the entire website.
 */

export const HOSPITAL_CONFIG = {
  // Brand & Identity
  name: "Raahat Hospital & Research Centre",
  shortName: "Raahat Hospital",
  tagline: "Empowering Lives with Advanced Medical Care & Compassion",
  registrationNo: "AS/NGN/MED/2018-092",
  accreditation: "ISO 9001:2015 & NABH Pre-Accredited Guidelines",

  // Location & Address
  address: {
    line1: "9JCJ+29C, Dhing Rd, Haibargaon, Shillongoni",
    city: "Nagaon",
    district: "Nagaon",
    state: "Assam",
    pinCode: "782002",
    country: "India",
    landmark: "Dhing Road, Haibargaon, Shillongoni",
    coordinates: {
      latitude: 26.3533,
      longitude: 92.6841,
    },
    googleMapsEmbedUrl:
      "https://maps.google.com/maps?q=9JCJ%2B29C%2C+Dhing+Rd%2C+Haibargaon%2C+Shillongoni%2C+Nagaon%2C+Assam+782002&t=&z=16&ie=UTF8&iwloc=&output=embed",
    googleMapsDirectionsUrl:
      "https://www.google.com/maps/search/?api=1&query=9JCJ%2B29C%2C+Dhing+Rd%2C+Haibargaon%2C+Shillongoni%2C+Nagaon%2C+Assam+782002",
  },

  // Contact Numbers (Click-to-Call friendly)
  contacts: {
    emergency: "+917002430726",
    emergencyDisplay: "+91 70024 30726",
    emergencyAlt: "+919365400219",
    emergencyAltDisplay: "+91 93654 00219",
    ambulance: "+917002430726",
    ambulanceDisplay: "+91 70024 30726",
    reception: "+918638338913",
    receptionDisplay: "+91 86383 38913",
    email: "raahathosp2022@gmail.com",
    supportEmail: "raahathosp2022@gmail.com",
  },

  // WhatsApp Integration
  whatsapp: {
    number: "917002430726",
    displayNumber: "+91 70024 30726",
    defaultMessage:
      "Hello Raahat Hospital, I would like to inquire about OPD consultations and doctor availability.",
    appointmentPrefix: "Hello Raahat Hospital Team, I have booked an appointment:",
  },

  // OPD & Working Timings
  timings: {
    emergency: "24 Hours / 7 Days a Week (Always Open)",
    opd: "10:00 AM – 8:00 PM (Doctor-Specific Schedules)",
    pharmacy: "24/7 In-House Pharmacy",
    labDiagnostics: "24/7 Advanced Pathology & Digital X-Ray",
    bloodBankTieUp: "24/7 Rapid Emergency Response",
  },

  // Official Bank & Payment Gateway Settings (SBIePay Single Settlement Account)
  payment: {
    consultationFeeDefault: 500, // ₹500 standard OPD booking fee
    currency: "INR",
    currencySymbol: "₹",
    gateway: "SBIePay",
    settlementMode: "Single Account",
    upi: {
      vpa: "raahathospital@sbi",
      payeeName: "Raahat Hospital & Research Centre",
      merchantCode: "8062", // Healthcare / Hospital MCC
    },
    officialBank: {
      bankName: "State Bank of India",
      branch: "Haibargaon Branch, Nagaon (Assam)",
      accountName: "Raahat Hospital & Research Centre Pvt. Ltd.",
      accountType: "Current Account",
      accountNumber: "38920194821",
      ifscCode: "SBIN0002071",
      micrCode: "782002003",
    },
    acceptedMethods: [
      "UPI (GPay, PhonePe, Paytm, BHIM via SBIePay)",
      "NetBanking (SBI, HDFC, ICICI, Axis, PNB via SBIePay)",
      "RuPay / Visa / MasterCard (via SBIePay)",
      "Cash / UPI at Hospital Registration Counter",
    ],
  },

  // Key Statistics Displayed on Website
  stats: {
    patientsTreated: "50,000+",
    expertDoctors: "25+",
    criticalCareBeds: "120+",
    emergencyResponseMinutes: "10 mins",
    patientApprovalRate: "99%",
  },
};
