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
    line1: "Near Haibargaon Flyover, Daccapatty",
    city: "Nagaon",
    district: "Nagaon",
    state: "Assam",
    pinCode: "782003",
    country: "India",
    landmark: "Beside State Bank of India Regional Hub, Haibargaon Branch",
    coordinates: {
      latitude: 26.3533,
      longitude: 92.6841,
    },
    googleMapsEmbedUrl: "https://maps.google.com/maps?q=Raahat+Hospital+Nagaon+Assam&t=&z=15&ie=UTF8&iwloc=&output=embed",
    googleMapsDirectionsUrl: "https://maps.google.com/?q=Raahat+Hospital+Nagaon+Assam",
  },

  // Contact Numbers (Click-to-Call friendly)
  contacts: {
    emergency: "+918011200000",
    emergencyDisplay: "+91 80112 00000",
    ambulance: "+919435061234",
    ambulanceDisplay: "+91 94350 61234",
    reception: "03672-295050",
    receptionDisplay: "03672-295050",
    tollFree: "1800-345-0920",
    tollFreeDisplay: "1800 345 0920",
    email: "care@raahathospital.com",
    supportEmail: "info@raahathospital.com",
  },

  // WhatsApp Integration
  whatsapp: {
    number: "918011200000",
    displayNumber: "+91 80112 00000",
    defaultMessage: "Hello Raahat Hospital, I would like to inquire about OPD consultations and doctor availability.",
    appointmentPrefix: "Hello Raahat Hospital Team, I have booked an appointment:",
  },

  // OPD & Working Timings
  timings: {
    emergency: "24 Hours / 7 Days a Week (Always Open)",
    opd: "Monday – Saturday: 9:00 AM – 8:00 PM | Sunday: 9:00 AM – 2:00 PM",
    pharmacy: "24/7 In-House Pharmacy",
    labDiagnostics: "24/7 Advanced Pathology & Digital X-Ray",
    bloodBankTieUp: "24/7 Rapid Emergency Response",
  },

  // Official Bank & Payment Gateway Settings
  payment: {
    consultationFeeDefault: 50, // ₹50 standard OPD booking fee
    currency: "INR",
    currencySymbol: "₹",
    upi: {
      vpa: "raahathospital@sbi",
      payeeName: "Raahat Hospital Research Centre",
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
      "UPI (GPay, PhonePe, Paytm, BHIM)",
      "Official NetBanking (SBI, HDFC, ICICI, Axis, PNB)",
      "RuPay / Visa / MasterCard",
      "Cash / UPI at Hospital Billing Counter"
    ],
  },

  // Key Statistics Displayed on Website
  stats: {
    patientsTreated: "50,000+",
    expertDoctors: "25+",
    criticalCareBeds: "120+",
    emergencyResponseMinutes: "10 mins",
    patientApprovalRate: "99%",
  }
};
