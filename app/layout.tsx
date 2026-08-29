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
  description: 'Raahat Hospital in Nagaon, Assam provides 24/7 Emergency Care, Advanced Diagnostics (CT Scan, Digital X-Ray, Pathology), Modular OT, and Multi-Specialty Consultations in Urology, Neurology, Cardiology, Orthopaedics, and Surgery.',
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
    siteName: 'Raahat Hospital',
    title: 'Raahat Hospital | Multi-Specialty Hospital & Research Centre',
    description: 'Premier multi-specialty healthcare and 24/7 emergency hospital in Nagaon, Assam. Book doctor appointments, view specialist OPD schedules, and explore facilities.',
    images: [
      {
        url: '/hospital-og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Raahat Hospital Nagaon Building and Medical Infrastructure',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Raahat Hospital - Care 4 Cure | Nagaon, Assam',
    description: '24/7 Emergency & Multi-Specialty Healthcare in Nagaon. Online doctor appointments & clinical consultations.',
    images: ['/hospital-og-image.jpg'],
  },
  alternates: {
    canonical: 'https://raahat-hospital.com',
  },
};

const hospitalSchema = {
  '@context': 'https://schema.org',
  '@type': ['Hospital', 'MedicalOrganization', 'EmergencyService'],
  name: 'Raahat Hospital',
  alternateName: 'Raahat Hospital & Research Centre',
  description: 'Multi-Specialty Hospital and Research Centre in Nagaon, Assam providing 24/7 emergency care, advanced diagnostics, modular operating theatres, and comprehensive specialist consultations.',
  url: 'https://raahat-hospital.com',
  logo: 'https://raahat-hospital.com/raahat_logo.png',
  image: 'https://raahat-hospital.com/hospital-og-image.jpg',
  telephone: '+919854012345',
  email: 'info@raahathospital.com',
  priceRange: '₹₹',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '9JCJ+29C, Dhing Rd, Haibargaon, Shillongoni',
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
      description: '24/7 Emergency & Inpatient Services',
    },
  ],
  availableService: [
    {
      '@type': 'MedicalProcedure',
      name: '24/7 Emergency & Critical Care',
    },
    {
      '@type': 'MedicalProcedure',
      name: 'Urology & Endo-Urology Surgery',
    },
    {
      '@type': 'MedicalProcedure',
      name: 'Neurology Consultation & Diagnostics',
    },
    {
      '@type': 'MedicalProcedure',
      name: 'Advanced Modular Operation Theatres',
    },
    {
      '@type': 'MedicalProcedure',
      name: 'Computed Tomography (CT Scan) & Digital X-Ray',
    },
    {
      '@type': 'MedicalProcedure',
      name: 'Dialysis Unit & Intensive Care (ICU)',
    },
    {
      '@type': 'MedicalProcedure',
      name: 'In-House 24/7 Pharmacy & Ambulance Services',
    },
  ],
};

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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(hospitalSchema) }}
        />
      </head>
      <body className="antialiased font-sans text-slate-900 bg-white">
        {children}
      </body>
    </html>
  );
}

