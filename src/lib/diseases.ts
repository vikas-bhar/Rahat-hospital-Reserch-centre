import { normalizeSpecialty } from './doctors';

export type DepartmentKey =
  | 'medicine'
  | 'orthopaedics'
  | 'general endo lap surgery'
  | 'pediatrics'
  | 'gynaecology obstetrics'
  | 'urology'
  | 'general surgery'
  | 'neurology'
  | 'neuropsychiatry'
  | 'ophthalmology'
  | 'ent'
  | 'pathology'
  | 'dermatology';

export interface DepartmentMeta {
  key: DepartmentKey;
  label: string;
  specialtyTitle: string;
}

export const DEPARTMENT_META: Record<DepartmentKey, DepartmentMeta> = {
  medicine: {
    key: 'medicine',
    label: 'General Medicine & Diabetes Care',
    specialtyTitle: '🏥 General Medicine & Diabetes Care in Nagaon',
  },
  orthopaedics: {
    key: 'orthopaedics',
    label: 'Orthopaedics & Trauma',
    specialtyTitle: '🦴 Orthopaedic Surgery & Trauma Care in Assam',
  },
  'general endo lap surgery': {
    key: 'general endo lap surgery',
    label: 'General & Endo-Lap Surgery',
    specialtyTitle: '✂️ General & Endo-Laparoscopic Surgery Nagaon',
  },
  pediatrics: {
    key: 'pediatrics',
    label: 'Pediatrics & Newborn Care',
    specialtyTitle: '👶 Pediatrics & Newborn Care Centre',
  },
  'gynaecology obstetrics': {
    key: 'gynaecology obstetrics',
    label: 'Gynaecology & Obstetrics',
    specialtyTitle: '🤰 Gynaecology & Advanced Obstetrics Nagaon',
  },
  urology: {
    key: 'urology',
    label: 'Urology & Stone Care',
    specialtyTitle: '💧 Urology & Stone Care Clinic Nagaon',
  },
  'general surgery': {
    key: 'general surgery',
    label: 'General Surgery',
    specialtyTitle: '✂️ Advanced General Surgery Nagaon',
  },
  neurology: {
    key: 'neurology',
    label: 'Neurology & Brain Health',
    specialtyTitle: '🧠 Neurology & Brain Health Specialist Nagaon',
  },
  neuropsychiatry: {
    key: 'neuropsychiatry',
    label: 'Neuropsychiatry & Mental Health',
    specialtyTitle: '🧠 Neuropsychiatry & Mental Healthcare',
  },
  ophthalmology: {
    key: 'ophthalmology',
    label: 'Ophthalmology & Eye Care',
    specialtyTitle: '👁️ Ophthalmology & Eye Surgery Nagaon',
  },
  ent: {
    key: 'ent',
    label: 'ENT (Ear, Nose & Throat)',
    specialtyTitle: '👂 ENT (Ear, Nose & Throat) Specialist',
  },
  pathology: {
    key: 'pathology',
    label: 'Pathology & Hematology Diagnostics',
    specialtyTitle: '🔬 24/7 Pathology & Advanced Diagnostics Nagaon',
  },
  dermatology: {
    key: 'dermatology',
    label: 'Dermatology & Skin Care',
    specialtyTitle: '🩺 Dermatology & Skin Care Clinic',
  },
};

export interface DiseaseEntry {
  name: string;
  letter: string;
  departmentKey: DepartmentKey;
  departmentLabel: string;
  specialtyTitle: string;
}

type RawDiseaseTuple = [string, DepartmentKey];

const RAW_DISEASES: RawDiseaseTuple[] = [
  // A (22 entries)
  ['Achalasia', 'general endo lap surgery'],
  ['Acne', 'dermatology'],
  ['Acromegaly', 'medicine'],
  ['Acute Kidney Injury', 'urology'],
  ["Addison's Disease", 'medicine'],
  ['Adenomyosis', 'gynaecology obstetrics'],
  ['AIDS', 'medicine'],
  ['Alcoholic Liver Disease', 'medicine'],
  ['Allergic Rhinitis', 'ent'],
  ["Alzheimer's Disease", 'neurology'],
  ['Amyloidosis', 'medicine'],
  ['Anemia', 'medicine'],
  ['Angina', 'medicine'],
  ['Ankylosing Spondylitis', 'orthopaedics'],
  ['Anorexia Nervosa', 'neuropsychiatry'],
  ['Appendicitis', 'general endo lap surgery'],
  ['Arrhythmia', 'medicine'],
  ['Arthritis', 'orthopaedics'],
  ['Asthma', 'medicine'],
  ['Atopic Dermatitis', 'dermatology'],
  ['Atherosclerosis', 'medicine'],
  ['Autism Spectrum Disorder', 'neuropsychiatry'],

  // B (19 entries)
  ['Bacterial Meningitis', 'neurology'],
  ["Baker's Cyst", 'orthopaedics'],
  ["Barrett's Esophagus", 'general endo lap surgery'],
  ["Bell's Palsy", 'neurology'],
  ['Benign Prostatic Hyperplasia', 'urology'],
  ['Bipolar Disorder', 'neuropsychiatry'],
  ['Bladder Cancer', 'urology'],
  ['Blepharitis', 'ophthalmology'],
  ['Blood Clot', 'medicine'],
  ['Bone Cancer', 'orthopaedics'],
  ['Botulism', 'medicine'],
  ['Brain Abscess', 'neurology'],
  ['Brain Tumor', 'neurology'],
  ['Breast Cancer', 'general surgery'],
  ['Bronchiectasis', 'medicine'],
  ['Bronchitis', 'medicine'],
  ['Brucellosis', 'medicine'],
  ['Bulimia Nervosa', 'neuropsychiatry'],
  ['Bursitis', 'orthopaedics'],

  // C (27 entries)
  ['Candidiasis', 'dermatology'],
  ['Cardiomyopathy', 'medicine'],
  ['Cataract', 'ophthalmology'],
  ['Celiac Disease', 'medicine'],
  ['Cellulitis', 'dermatology'],
  ['Cerebral Palsy', 'neurology'],
  ['Chagas Disease', 'medicine'],
  ['Chikungunya', 'medicine'],
  ['Chickenpox', 'medicine'],
  ['Chlamydia', 'gynaecology obstetrics'],
  ['Cholera', 'medicine'],
  ['Chronic Fatigue Syndrome', 'medicine'],
  ['Chronic Kidney Disease', 'urology'],
  ['Cirrhosis', 'medicine'],
  ['Cluster Headache', 'neurology'],
  ['Coeliac Disease', 'medicine'],
  ['Colitis', 'medicine'],
  ['Colon Cancer', 'general endo lap surgery'],
  ['Common Cold', 'medicine'],
  ['Conjunctivitis', 'ophthalmology'],
  ['COPD', 'medicine'],
  ['Coronary Artery Disease', 'medicine'],
  ['COVID-19', 'medicine'],
  ["Crohn's Disease", 'medicine'],
  ["Cushing's Syndrome", 'medicine'],
  ['Cystic Fibrosis', 'medicine'],
  ['Cystitis', 'urology'],

  // D (14 entries)
  ['Dandruff', 'dermatology'],
  ['Dehydration', 'medicine'],
  ['Dementia', 'neurology'],
  ['Dengue Fever', 'medicine'],
  ['Depression', 'neuropsychiatry'],
  ['Dermatitis', 'dermatology'],
  ['Diabetes Mellitus', 'medicine'],
  ['Diabetic Neuropathy', 'neurology'],
  ['Diarrhea', 'medicine'],
  ['Diverticulitis', 'general endo lap surgery'],
  ['Down Syndrome', 'pediatrics'],
  ['Dyslexia', 'neuropsychiatry'],
  ['Dysmenorrhea', 'gynaecology obstetrics'],
  ['Dystonia', 'neurology'],

  // E (11 entries)
  ['Ebola Virus Disease', 'medicine'],
  ['Eczema', 'dermatology'],
  ['Edwards Syndrome', 'pediatrics'],
  ['Emphysema', 'medicine'],
  ['Endocarditis', 'medicine'],
  ['Endometriosis', 'gynaecology obstetrics'],
  ['Epilepsy', 'neurology'],
  ['Erectile Dysfunction', 'urology'],
  ['Erythema Multiforme', 'dermatology'],
  ['Esophageal Cancer', 'general endo lap surgery'],
  ['Essential Tremor', 'neurology'],

  // F (10 entries)
  ['Fabry Disease', 'medicine'],
  ['Facial Paralysis', 'neurology'],
  ['Fatty Liver Disease', 'medicine'],
  ['Febrile Seizure', 'pediatrics'],
  ['Fibromyalgia', 'orthopaedics'],
  ['Fibrosis', 'medicine'],
  ['Food Allergy', 'medicine'],
  ['Food Poisoning', 'medicine'],
  ['Fragile X Syndrome', 'pediatrics'],
  ['Frostbite', 'general surgery'],

  // G (12 entries)
  ['Gallstones', 'general endo lap surgery'],
  ['Gangrene', 'general surgery'],
  ['Gastritis', 'medicine'],
  ['Gastroenteritis', 'medicine'],
  ['Gastroesophageal Reflux Disease', 'medicine'],
  ['Gaucher Disease', 'medicine'],
  ['Genital Herpes', 'dermatology'],
  ['Glaucoma', 'ophthalmology'],
  ['Glomerulonephritis', 'urology'],
  ['Gout', 'orthopaedics'],
  ["Graves' Disease", 'medicine'],
  ['Guillain-Barré Syndrome', 'neurology'],

  // H (20 entries)
  ['Hair Loss (Alopecia)', 'dermatology'],
  ['Hand-Foot-and-Mouth Disease', 'pediatrics'],
  ["Hashimoto's Thyroiditis", 'medicine'],
  ['Head Lice', 'dermatology'],
  ['Heart Failure', 'medicine'],
  ['Hemochromatosis', 'medicine'],
  ['Hemophilia', 'pathology'],
  ['Hepatitis A', 'medicine'],
  ['Hepatitis B', 'medicine'],
  ['Hepatitis C', 'medicine'],
  ['Hernia', 'general endo lap surgery'],
  ['Herpes Simplex', 'dermatology'],
  ['Hidradenitis Suppurativa', 'dermatology'],
  ['HIV Infection', 'medicine'],
  ['Hodgkin Lymphoma', 'pathology'],
  ["Huntington's Disease", 'neurology'],
  ['Hydrocephalus', 'neurology'],
  ['Hypertension', 'medicine'],
  ['Hyperthyroidism', 'medicine'],
  ['Hypothyroidism', 'medicine'],

  // I (11 entries)
  ['Idiopathic Pulmonary Fibrosis', 'medicine'],
  ['Impetigo', 'dermatology'],
  ['Infectious Mononucleosis', 'medicine'],
  ['Infertility', 'gynaecology obstetrics'],
  ['Inflammatory Bowel Disease', 'medicine'],
  ['Influenza', 'medicine'],
  ['Insomnia', 'neuropsychiatry'],
  ['Interstitial Cystitis', 'urology'],
  ['Iron-Deficiency Anemia', 'medicine'],
  ['Irritable Bowel Syndrome', 'medicine'],
  ['Ischemic Heart Disease', 'medicine'],

  // J (6 entries)
  ['Japanese Encephalitis', 'neurology'],
  ['Jaundice', 'medicine'],
  ['Jaw Osteonecrosis', 'orthopaedics'],
  ['Jejunal Atresia', 'pediatrics'],
  ['Juvenile Arthritis', 'pediatrics'],
  ['Juvenile Diabetes', 'pediatrics'],

  // K (9 entries)
  ['Kaposi Sarcoma', 'dermatology'],
  ['Kawasaki Disease', 'pediatrics'],
  ['Keloid', 'dermatology'],
  ['Keratosis', 'dermatology'],
  ['Keratitis', 'ophthalmology'],
  ['Kidney Cancer', 'urology'],
  ['Kidney Stones', 'urology'],
  ['Klinefelter Syndrome', 'urology'],
  ['Krabbe Disease', 'neurology'],

  // L (14 entries)
  ['Laryngitis', 'ent'],
  ["Legionnaires' Disease", 'medicine'],
  ['Leishmaniasis', 'medicine'],
  ['Leprosy', 'dermatology'],
  ['Leukemia', 'pathology'],
  ['Lewy Body Dementia', 'neurology'],
  ['Lichen Planus', 'dermatology'],
  ['Lichen Sclerosus', 'dermatology'],
  ['Lipoma', 'general surgery'],
  ['Liver Cancer', 'general surgery'],
  ['Liver Disease', 'medicine'],
  ['Lupus', 'medicine'],
  ['Lyme Disease', 'medicine'],
  ['Lymphoma', 'pathology'],

  // M (17 entries)
  ['Malaria', 'medicine'],
  ['Malnutrition', 'medicine'],
  ['Marfan Syndrome', 'orthopaedics'],
  ['Mastitis', 'gynaecology obstetrics'],
  ['Measles', 'pediatrics'],
  ['Melanoma', 'dermatology'],
  ["Meniere's Disease", 'ent'],
  ['Meningitis', 'neurology'],
  ['Migraine', 'neurology'],
  ['Mitral Valve Prolapse', 'medicine'],
  ['Molluscum Contagiosum', 'dermatology'],
  ['Motor Neuron Disease', 'neurology'],
  ['Multiple Myeloma', 'pathology'],
  ['Multiple Sclerosis', 'neurology'],
  ['Muscular Dystrophy', 'neurology'],
  ['Myasthenia Gravis', 'neurology'],
  ['Myocardial Infarction', 'medicine'],

  // N (11 entries)
  ['Narcolepsy', 'neurology'],
  ['Nasal Polyps', 'ent'],
  ['Necrotizing Fasciitis', 'general surgery'],
  ['Nephritis', 'urology'],
  ['Nephrotic Syndrome', 'urology'],
  ['Neuralgia', 'neurology'],
  ['Neurofibromatosis', 'neurology'],
  ['Neuropathy', 'neurology'],
  ['Non-Hodgkin Lymphoma', 'pathology'],
  ['Norovirus Infection', 'medicine'],
  ['Nystagmus', 'ophthalmology'],

  // O (11 entries)
  ['Obesity', 'medicine'],
  ['Obsessive-Compulsive Disorder', 'neuropsychiatry'],
  ['Ocular Migraine', 'ophthalmology'],
  ['Oral Cancer', 'ent'],
  ['Osteoarthritis', 'orthopaedics'],
  ['Osteomyelitis', 'orthopaedics'],
  ['Osteoporosis', 'orthopaedics'],
  ['Osteosarcoma', 'orthopaedics'],
  ['Otitis Media', 'ent'],
  ['Ovarian Cancer', 'gynaecology obstetrics'],
  ['Ovarian Cysts', 'gynaecology obstetrics'],

  // P (18 entries)
  ["Paget's Disease of Bone", 'orthopaedics'],
  ['Pancreatitis', 'general endo lap surgery'],
  ["Parkinson's Disease", 'neurology'],
  ['Pelvic Inflammatory Disease', 'gynaecology obstetrics'],
  ['Peptic Ulcer Disease', 'medicine'],
  ['Pericarditis', 'medicine'],
  ['Peripheral Artery Disease', 'general surgery'],
  ['Pertussis', 'pediatrics'],
  ['Pheochromocytoma', 'medicine'],
  ['Pilonidal Disease', 'general surgery'],
  ['Pink Eye', 'ophthalmology'],
  ['Plague', 'medicine'],
  ['Pleurisy', 'medicine'],
  ['Pneumonia', 'medicine'],
  ['Polio', 'pediatrics'],
  ['Polycystic Ovary Syndrome', 'gynaecology obstetrics'],
  ['Psoriasis', 'dermatology'],
  ['Pulmonary Embolism', 'medicine'],

  // Q (3 entries)
  ['Q Fever', 'medicine'],
  ['Quadriplegia', 'neurology'],
  ["Quincke's Edema (Angioedema)", 'dermatology'],

  // R (13 entries)
  ['Rabies', 'medicine'],
  ["Raynaud's Disease", 'medicine'],
  ['Reactive Arthritis', 'orthopaedics'],
  ['Rectal Cancer', 'general surgery'],
  ['Reflux Disease', 'medicine'],
  ['Restless Legs Syndrome', 'neurology'],
  ['Retinal Detachment', 'ophthalmology'],
  ['Rheumatic Fever', 'medicine'],
  ['Rheumatoid Arthritis', 'orthopaedics'],
  ['Rhinitis', 'ent'],
  ['Ringworm', 'dermatology'],
  ['Rosacea', 'dermatology'],
  ['Rotavirus Infection', 'pediatrics'],

  // S (20 entries)
  ['Salmonellosis', 'medicine'],
  ['Sarcoidosis', 'medicine'],
  ['Scabies', 'dermatology'],
  ['Scarlet Fever', 'pediatrics'],
  ['Schizophrenia', 'neuropsychiatry'],
  ['Scleroderma', 'dermatology'],
  ['Sepsis', 'medicine'],
  ['Shingles', 'dermatology'],
  ['Sickle Cell Disease', 'pathology'],
  ['Sinusitis', 'ent'],
  ['Sleep Apnea', 'ent'],
  ['Smallpox', 'medicine'],
  ['Spina Bifida', 'neurology'],
  ['Spinal Muscular Atrophy', 'neurology'],
  ['Spinal Stenosis', 'orthopaedics'],
  ['Stroke', 'neurology'],
  ['Stomach Cancer', 'general endo lap surgery'],
  ['Strep Throat', 'ent'],
  ['Subarachnoid Hemorrhage', 'neurology'],
  ['Systemic Lupus Erythematosus', 'medicine'],

  // T (17 entries)
  ['Tachycardia', 'medicine'],
  ['Tay-Sachs Disease', 'neurology'],
  ['Tendinitis', 'orthopaedics'],
  ['Tetanus', 'medicine'],
  ['Thalassemia', 'pathology'],
  ['Thrombosis', 'medicine'],
  ['Thyroid Cancer', 'general surgery'],
  ['Thyroiditis', 'medicine'],
  ['Tinnitus', 'ent'],
  ['Tonsillitis', 'ent'],
  ['Tourette Syndrome', 'neuropsychiatry'],
  ['Toxoplasmosis', 'medicine'],
  ['Transient Ischemic Attack', 'neurology'],
  ['Trigeminal Neuralgia', 'neurology'],
  ['Tuberculosis', 'medicine'],
  ['Turner Syndrome', 'gynaecology obstetrics'],
  ['Typhoid Fever', 'medicine'],

  // U (8 entries)
  ['Ulcerative Colitis', 'medicine'],
  ['Ulnar Neuropathy', 'neurology'],
  ['Ureteral Stones', 'urology'],
  ['Urethritis', 'urology'],
  ['Urinary Incontinence', 'urology'],
  ['Urinary Tract Infection', 'urology'],
  ['Urticaria', 'dermatology'],
  ['Uveitis', 'ophthalmology'],

  // V (9 entries)
  ['Vaginitis', 'gynaecology obstetrics'],
  ['Varicella', 'medicine'],
  ['Varicose Veins', 'general surgery'],
  ['Vascular Dementia', 'neurology'],
  ['Vasculitis', 'medicine'],
  ['Vertigo', 'ent'],
  ['Viral Hepatitis', 'medicine'],
  ['Vitiligo', 'dermatology'],
  ['Von Willebrand Disease', 'pathology'],

  // W (5 entries)
  ['Warts', 'dermatology'],
  ['West Nile Virus Disease', 'medicine'],
  ["Whipple's Disease", 'medicine'],
  ['Whooping Cough', 'pediatrics'],
  ["Wilson's Disease", 'neurology'],

  // X (5 entries)
  ['Xanthoma', 'dermatology'],
  ['Xeroderma', 'dermatology'],
  ['Xerophthalmia', 'ophthalmology'],
  ['X-linked Agammaglobulinemia', 'pathology'],
  ['X-linked Adrenoleukodystrophy', 'neurology'],

  // Y (4 entries)
  ['Yaws', 'dermatology'],
  ['Yellow Fever', 'medicine'],
  ['Yellow Nail Syndrome', 'dermatology'],
  ['Yersiniosis', 'medicine'],

  // Z (3 entries)
  ['Zika Virus Disease', 'medicine'],
  ['Zollinger-Ellison Syndrome', 'medicine'],
  ['Zoster (Shingles)', 'dermatology'],
];

export const aToZDiseases: DiseaseEntry[] = RAW_DISEASES.map(([name, departmentKey]) => {
  const meta = DEPARTMENT_META[departmentKey];
  return {
    name,
    letter: name.charAt(0).toUpperCase(),
    departmentKey,
    departmentLabel: meta.label,
    specialtyTitle: meta.specialtyTitle,
  };
});

export const ALPHABET_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function getDiseasesForSpecialty(specialtyStr: string): DiseaseEntry[] {
  const norm = normalizeSpecialty(specialtyStr);
  if (!norm) return [];
  return aToZDiseases.filter((d) => d.departmentKey === norm);
}
