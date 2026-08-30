import type { Metadata, Viewport } from 'next';
import { Inter, Outfit } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
});

export const viewport: Viewport = {
  themeColor: '#0B4DA2',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: 'Raahat Hospital | Multi-Specialty Hospital & Research Centre, Nagaon, Assam',
  description: 'Raahat Hospital is a premier 24x7 multi-specialty hospital in Nagaon, Assam offering ICU, emergency trauma care, gynecology, orthopedics, and advanced diagnostics.',
  keywords: [
    'Raahat Hospital',
    'Hospital in Nagaon',
    'Best Hospital Nagaon Assam',
    'Multi-Specialty Hospital Assam',
    'Urology Doctor Nagaon',
    'Neurology Specialist Nagaon',
    'Doctor Appointment Booking Nagaon',
    '24/7 Emergency Hospital Nagaon',
    'Dialysis CT Scan Nagaon',
    'Dr Noushim Akram Huda',
    'Dr Khursid Alam',
    'Care 4 Cure Hospital Nagaon'
  ],
  authors: [{ name: 'Raahat Hospital Administration' }],
  creator: 'Raahat Hospital',
  publisher: 'Raahat Hospital & Research Centre',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://raahat-hospital.com',
    siteName: 'Raahat Hospital & Research Centre',
    title: 'Raahat Hospital | Multi-Specialty Hospital & Research Centre, Nagaon, Assam',
    description: 'Raahat Hospital is a premier 24x7 multi-specialty hospital in Nagaon, Assam offering ICU, emergency trauma care, gynecology, orthopedics, and advanced diagnostics.',
    images: [
      {
        url: '/hospital-og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Raahat Hospital Nagaon reception and patient lobby',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Raahat Hospital | Multi-Specialty Hospital & Research Centre, Nagaon, Assam',
    description: 'Raahat Hospital is a premier 24x7 multi-specialty hospital in Nagaon, Assam offering ICU, emergency trauma care, gynecology, orthopedics, and advanced diagnostics.',
    images: ['/hospital-og-image.jpg'],
  },
  alternates: {
    canonical: 'https://raahat-hospital.com',
  },
};

const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': ['Hospital', 'MedicalOrganization', 'EmergencyService'],
    name: 'Raahat Hospital & Research Centre',
    alternateName: 'Raahat Hospital',
    description: 'Raahat Hospital is a premier 24x7 multi-specialty hospital in Nagaon, Assam offering ICU, emergency trauma care, gynecology, orthopedics, and advanced diagnostics.',
    url: 'https://raahat-hospital.com',
    logo: 'https://raahat-hospital.com/raahat_logo.png',
    image: 'https://raahat-hospital.com/hospital-og-image.jpg',
    telephone: ['+91 70024 30726', '+91 86383 38913'],
    email: 'info@raahathospital.com',
    priceRange: '₹₹',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Dhing Rd, Haibargaon, Shillongoni',
      addressLocality: 'Nagaon',
      addressRegion: 'Assam',
      postalCode: '782002',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 26.3533,
      longitude: 92.6841,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: '00:00',
        closes: '23:59',
        description: '24/7 Emergency & ICU Services',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: '09:00',
        closes: '21:00',
        description: 'Outpatient Department (OPD) & Specialist Consultations',
      },
    ],
    medicalSpecialty: [
      'Gynaecology & Obstetrics',
      'Orthopaedic Surgery & Trauma Care',
      'General Medicine & Diabetes Care',
      'Urology & Endo-Urology',
      'Neurology & Neurosurgery',
      'Ophthalmology',
      'ENT (Ear, Nose, Throat)',
      'General & Endo-Lap Surgery',
      'Pathology & Advanced Diagnostics'
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Physician',
    name: 'Dr. Nazrul Islam',
    jobTitle: 'Chairman & Senior Consultant – Gynaecology & Obstetrics',
    medicalSpecialty: 'Gynaecology & Obstetrics',
    worksFor: {
      '@type': 'Hospital',
      name: 'Raahat Hospital & Research Centre',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Physician',
    name: 'Dr. S.M.A Zakaria',
    jobTitle: 'Consultant Gynaecologist & Obstetrician',
    medicalSpecialty: 'Gynaecology & Obstetrics',
    worksFor: {
      '@type': 'Hospital',
      name: 'Raahat Hospital & Research Centre',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Physician',
    name: 'Dr. Noushim Akram Huda',
    jobTitle: 'Consultant Urologist & Surgeon',
    medicalSpecialty: 'Urology',
    worksFor: {
      '@type': 'Hospital',
      name: 'Raahat Hospital & Research Centre',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Physician',
    name: 'Dr. Khursid Alam',
    jobTitle: 'Consultant Neurology Specialist',
    medicalSpecialty: 'Neurology',
    worksFor: {
      '@type': 'Hospital',
      name: 'Raahat Hospital & Research Centre',
    },
  },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="antialiased font-sans text-slate-900 bg-white">
        {children}
      </body>
    </html>
  );
}

