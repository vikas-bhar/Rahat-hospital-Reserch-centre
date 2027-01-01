import { useMemo, useState, useEffect, useRef } from 'react';
import {
  Search,
  Stethoscope,
  Calendar,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  X,
  Activity,
  UserCheck,
  Filter
} from 'lucide-react';
import {
  aToZDiseases,
  ALPHABET_LETTERS,
  DEPARTMENT_META,
  DepartmentKey,
  DiseaseEntry
} from '../lib/diseases';
import { Doctor, getDoctorsForSpecialty } from '../lib/doctors';

interface DiseaseDirectoryProps {
  doctors: Doctor[];
  activeDepartmentFilter?: string;
  onBookDiseaseAppointment: (specialtyTitle: string, doctorName: string, diseaseName: string) => void;
  onViewDoctorProfile: (doctor: Doctor) => void;
}

export default function DiseaseDirectory({
  doctors,
  activeDepartmentFilter = 'All',
  onBookDiseaseAppointment,
  onViewDoctorProfile
}: DiseaseDirectoryProps) {
  const INITIAL_VISIBLE = 6;
  const LOAD_MORE_STEP = 6;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState<string>('A');
  const [selectedDeptKey, setSelectedDeptKey] = useState<'All' | DepartmentKey>('All');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const cardsGridRef = useRef<HTMLDivElement | null>(null);

  // Sync if user clicked a department in Specialties section
  useEffect(() => {
    if (activeDepartmentFilter && activeDepartmentFilter !== 'All') {
      const matchedEntry = Object.values(DEPARTMENT_META).find(
        (m) => m.specialtyTitle === activeDepartmentFilter || m.key === activeDepartmentFilter
      );
      if (matchedEntry) {
        setSelectedDeptKey(matchedEntry.key);
        setSelectedLetter('ALL');
      }
    }
  }, [activeDepartmentFilter]);

  const departmentList = useMemo(() => Object.values(DEPARTMENT_META), []);

  // Letter counts under current department/search filter
  const letterCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    ALPHABET_LETTERS.forEach((l) => {
      counts[l] = 0;
    });
    const q = searchQuery.trim().toLowerCase();
    aToZDiseases.forEach((item) => {
      if (selectedDeptKey !== 'All' && item.departmentKey !== selectedDeptKey) return;
      if (q && !item.name.toLowerCase().includes(q) && !item.departmentLabel.toLowerCase().includes(q)) return;
      counts[item.letter] = (counts[item.letter] || 0) + 1;
    });
    return counts;
  }, [searchQuery, selectedDeptKey]);

  const filteredDiseases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return aToZDiseases.filter((item) => {
      if (selectedDeptKey !== 'All' && item.departmentKey !== selectedDeptKey) return false;
      if (q) {
        const matchesQuery =
          item.name.toLowerCase().includes(q) ||
          item.departmentLabel.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      } else if (selectedLetter !== 'ALL') {
        if (item.letter !== selectedLetter) return false;
      }
      return true;
    });
  }, [searchQuery, selectedLetter, selectedDeptKey]);

  const displayedDiseases = filteredDiseases.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredDiseases.length - displayedDiseases.length);
  const isExpanded = visibleCount > INITIAL_VISIBLE;

  const handleSelectLetter = (letter: string) => {
    setSelectedLetter(letter);
    setVisibleCount(INITIAL_VISIBLE);
  };

  const handleSelectDepartment = (key: 'All' | DepartmentKey) => {
    setSelectedDeptKey(key);
    setVisibleCount(INITIAL_VISIBLE);
    if (key !== 'All') {
      setSelectedLetter('ALL');
    } else if (!searchQuery.trim()) {
      setSelectedLetter('A');
    }
  };

  const handleSeeMore = () => {
    setVisibleCount((prev) => Math.min(filteredDiseases.length, prev + LOAD_MORE_STEP));
  };

  const handleShowAll = () => {
    setVisibleCount(filteredDiseases.length);
  };

  const handleSeeLess = () => {
    setVisibleCount(INITIAL_VISIBLE);
    cardsGridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="diseases-directory"
      className="px-4 sm:px-6 py-14 md:py-20 bg-gradient-to-b from-slate-50 via-white to-slate-50/70 border-y border-slate-100 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 border border-blue-100 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
            <Activity className="w-3.5 h-3.5 text-blue-600" />
            <span>A–Z Diseases &amp; Direct Doctor Finder</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 font-outfit tracking-tight">
            Conditions &amp; Treatments (A–Z)
          </h2>
          <p className="text-sm md:text-base text-slate-600 mt-3 leading-relaxed font-sans">
            Search any disease or medical condition from A to Z to immediately find the dedicated Raahat Hospital specialist doctor &amp; book your slot directly.
          </p>
        </div>

        {/* Search & Department Filter Bar */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-4 sm:p-6 mb-8 space-y-5">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(INITIAL_VISIBLE);
                }}
                placeholder="Search any disease (e.g. Kidney Stones, Migraine, Diabetes...)"
                className="w-full pl-11 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-base sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setVisibleCount(INITIAL_VISIBLE);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Filter className="w-4 h-4 text-slate-400 hidden sm:block" />
              <select
                value={selectedDeptKey}
                onChange={(e) => handleSelectDepartment(e.target.value as 'All' | DepartmentKey)}
                className="w-full md:w-64 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-base sm:text-sm font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition cursor-pointer"
              >
                <option value="All">All Departments ({aToZDiseases.length} Conditions)</option>
                {departmentList.map((dept) => {
                  const count = aToZDiseases.filter((d) => d.departmentKey === dept.key).length;
                  return (
                    <option key={dept.key} value={dept.key}>
                      {dept.label} ({count})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* A-Z Alphabet Jump Bar */}
          {!searchQuery.trim() && (
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  Browse Alphabetically (A–Z)
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectLetter(selectedLetter === 'ALL' ? 'A' : 'ALL')}
                  className={`min-h-[34px] text-xs font-bold px-3.5 py-1.5 rounded-full border transition cursor-pointer inline-flex items-center justify-center whitespace-nowrap ${
                    selectedLetter === 'ALL'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {selectedLetter === 'ALL' ? 'Showing All Letters' : 'Show All A–Z'}
                </button>
              </div>

              <div className="flex overflow-x-auto sm:flex-wrap sm:overflow-visible gap-1.5 pb-1.5 sm:pb-0 scrollbar-none snap-x">
                {ALPHABET_LETTERS.map((letter) => {
                  const count = letterCounts[letter] || 0;
                  const isActive = selectedLetter === letter;
                  return (
                    <button
                      key={letter}
                      type="button"
                      disabled={count === 0}
                      onClick={() => handleSelectLetter(letter)}
                      className={`min-w-[38px] sm:min-w-[34px] h-10 sm:h-9 px-2.5 sm:px-2 rounded-xl text-xs font-extrabold transition-all border cursor-pointer flex items-center justify-center shrink-0 snap-start ${
                        isActive
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-200'
                          : count === 0
                          ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/40'
                      }`}
                      title={`${letter}: ${count} condition${count === 1 ? '' : 's'}`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Results Meta */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5 px-1">
          <p className="text-xs sm:text-sm font-semibold text-slate-600">
            Showing{' '}
            <span className="font-black text-slate-900">{displayedDiseases.length}</span> of{' '}
            <span className="font-black text-slate-900">{filteredDiseases.length}</span>{' '}
            matching condition{filteredDiseases.length === 1 ? '' : 's'}
            {selectedDeptKey !== 'All' && (
              <span className="text-blue-600">
                {' '}
                in {DEPARTMENT_META[selectedDeptKey].label}
              </span>
            )}
            {!searchQuery.trim() && selectedLetter !== 'ALL' && (
              <span className="text-blue-600"> starting with &ldquo;{selectedLetter}&rdquo;</span>
            )}
          </p>

          {(searchQuery || selectedDeptKey !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedDeptKey('All');
                setSelectedLetter('A');
                setVisibleCount(INITIAL_VISIBLE);
              }}
              className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Disease Cards Grid */}
        {filteredDiseases.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-3xl p-10 text-center max-w-lg mx-auto shadow-xs">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Stethoscope className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 font-outfit">No Matching Condition Found</h4>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-5">
              Try a different keyword or browse by department. Our General Medicine &amp; OPD specialists are available daily.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedDeptKey('All');
                setSelectedLetter('A');
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-full transition cursor-pointer"
            >
              Reset A–Z Directory
            </button>
          </div>
        ) : (
          <>
            <div
              ref={cardsGridRef}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 scroll-mt-24"
            >
              {displayedDiseases.map((item: DiseaseEntry) => {
                const matchedDoctors = getDoctorsForSpecialty(item.departmentKey, doctors);
                const primaryDoctor = matchedDoctors[0];

                return (
                  <div
                    key={`${item.name}-${item.departmentKey}`}
                    className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-5 hover:border-blue-400/60 hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-2.5 sm:gap-3 group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5 sm:mb-2">
                        <span className="inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-blue-50 text-blue-700 text-[11px] sm:text-xs font-black border border-blue-100 shrink-0">
                          {item.letter}
                        </span>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 sm:py-1 rounded-full bg-slate-100 text-slate-700 truncate max-w-[78%] leading-tight">
                          {item.departmentLabel}
                        </span>
                      </div>

                      <h3 className="text-[15px] sm:text-lg font-extrabold text-slate-900 font-outfit leading-snug group-hover:text-blue-700 transition-colors">
                        {item.name}
                      </h3>
                    </div>

                    {/* Direct Treating Specialist(s) */}
                    <div className="pt-2.5 sm:pt-3 border-t border-slate-100 space-y-2 sm:space-y-2.5">
                      {matchedDoctors.length > 0 ? (
                        <div className="space-y-1.5">
                          <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 flex items-center gap-1">
                            <UserCheck className="w-3 h-3 shrink-0" />
                            <span>Direct Specialist{matchedDoctors.length > 1 ? 's' : ''}:</span>
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {matchedDoctors.map((doc) => (
                              <button
                                key={doc.id || doc.name}
                                type="button"
                                onClick={() => onViewDoctorProfile(doc)}
                                className="min-h-[32px] text-xs font-bold text-slate-800 bg-blue-50/70 hover:bg-blue-100 active:bg-blue-100 border border-blue-100 px-2.5 py-1 rounded-lg transition flex items-center gap-1 cursor-pointer text-left"
                                title={`View profile & timings for ${doc.name}`}
                              >
                                <span className="truncate max-w-[200px] sm:max-w-none">{doc.name}</span>
                                <ChevronRight className="w-3 h-3 text-blue-600 shrink-0" />
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                          <Stethoscope className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">On-Duty {item.departmentLabel} Specialist</span>
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          onBookDiseaseAppointment(
                            item.specialtyTitle,
                            primaryDoctor ? primaryDoctor.name : 'Any Specialist',
                            item.name
                          )
                        }
                        className="w-full min-h-[42px] py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          {primaryDoctor
                            ? `Book ${primaryDoctor.name}`
                            : `Book ${item.departmentLabel}`}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredDiseases.length > INITIAL_VISIBLE && (
              <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3">
                {remainingCount > 0 && (
                  <button
                    type="button"
                    onClick={handleSeeMore}
                    className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm shadow-md transition cursor-pointer whitespace-nowrap"
                  >
                    <span>
                      See More ({Math.min(LOAD_MORE_STEP, remainingCount)} of {remainingCount} more)
                    </span>
                    <ChevronDown className="w-4 h-4 shrink-0" />
                  </button>
                )}

                {remainingCount > LOAD_MORE_STEP && (
                  <button
                    type="button"
                    onClick={handleShowAll}
                    className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-700 border border-slate-200 px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm transition cursor-pointer whitespace-nowrap"
                  >
                    <span>Show All ({filteredDiseases.length})</span>
                  </button>
                )}

                {isExpanded && (
                  <button
                    type="button"
                    onClick={handleSeeLess}
                    className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 active:scale-[0.99] text-slate-700 px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm transition cursor-pointer whitespace-nowrap"
                  >
                    <span>See Less</span>
                    <ChevronUp className="w-4 h-4 shrink-0" />
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
