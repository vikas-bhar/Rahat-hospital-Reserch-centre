import React from 'react';
import { specialties, slugify } from '@/lib/data';
import DepartmentClient from './DepartmentClient';
import Link from 'next/link';
import { RaahatLogo } from '@/app/components/RaahatLogo';

export function generateStaticParams() {
  return specialties.map((spec) => ({
    slug: slugify(spec.title),
  }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function DepartmentPage({ params }: PageProps) {
  const { slug } = await params;

  const departmentExists = specialties.some(s => slugify(s.title) === slug);

  if (!departmentExists) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-slate-50">
        <RaahatLogo className="w-24 h-24 mb-6" />
        <h1 className="text-3xl font-black text-slate-900 font-outfit mb-4">Department Not Found</h1>
        <p className="text-slate-600 mb-8 max-w-md">The medical department you are looking for does not exist or has been renamed.</p>
        <Link 
          href="/" 
          className="bg-blue-600 text-white font-bold px-8 py-3 rounded-full hover:bg-blue-700 transition shadow-lg shadow-blue-200"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return <DepartmentClient slug={slug} />;
}
