import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { filterOptions, sortOptions } from "@/config";
import { AuthContext } from "@/context/auth-context";
import { StudentContext } from "@/context/student-context";
import {
  checkCoursePurchaseInfoService,
  fetchStudentViewCourseListService,
} from "@/services";
import { ArrowUpDown, SlidersHorizontal, X, BookOpen, ChevronDown } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

// ── THEME ─────────────────────────────────────────────────────────────────────
const T = {
  primary:     "#1E293B",
  accent:      "#EF4444",
  accentHover: "#DC2626",
  muted:       "#64748B",
  subtle:      "#94A3B8",
  bg:          "#F8FAFC",
  card:        "#FFFFFF",
  border:      "#E2E8F0",
  borderHover: "#CBD5E1",
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
  .sc-root * { box-sizing: border-box; }
  .sc-root { font-family: 'DM Sans','Segoe UI',sans-serif; }

  /* Filter checkbox label */
  .sc-filter-label {
    display: flex; align-items: center; gap: 10px;
    padding: 7px 10px; border-radius: 8px;
    cursor: pointer; font-size: 13px; font-weight: 500;
    color: ${T.muted}; transition: all .15s; user-select: none;
  }
  .sc-filter-label:hover { background: rgba(30,41,59,0.04); color: ${T.primary}; }
  .sc-filter-label.checked { color: ${T.primary}; font-weight: 600; }

  /* Course card */
  .sc-course-card {
    display: flex; gap: 0;
    background: ${T.card}; border: 1px solid ${T.border};
    border-radius: 14px; overflow: hidden; cursor: pointer;
    transition: all .2s ease;
  }
  .sc-course-card:hover {
    border-color: ${T.borderHover};
    box-shadow: 0 8px 32px rgba(30,41,59,0.1);
    transform: translateY(-1px);
  }

  /* Sort dropdown */
  .sc-sort-btn {
    display: flex; align-items: center; gap: 7px;
    padding: 8px 14px; border-radius: 9px;
    border: 1.5px solid ${T.border}; background: ${T.card};
    font-size: 13px; font-weight: 600; color: ${T.primary};
    cursor: pointer; font-family: 'DM Sans',sans-serif;
    transition: all .18s; position: relative;
  }
  .sc-sort-btn:hover { border-color: ${T.primary}; }

  .sc-sort-menu {
    position: absolute; top: calc(100% + 8px); right: 0;
    background: ${T.card}; border: 1px solid ${T.border};
    border-radius: 12px; box-shadow: 0 8px 32px rgba(30,41,59,0.12);
    min-width: 190px; z-index: 100; overflow: hidden;
    animation: dropIn .18s ease;
  }
  .sc-sort-item {
    display: flex; align-items: center; justify-content: space-between;
    width: 100%; padding: 10px 14px; background: transparent; border: none;
    font-size: 13px; font-weight: 500; color: ${T.muted};
    cursor: pointer; font-family: 'DM Sans',sans-serif; text-align: left;
    transition: background .13s;
  }
  .sc-sort-item:hover { background: #F1F5F9; color: ${T.primary}; }
  .sc-sort-item.active { color: ${T.primary}; font-weight: 700; background: rgba(30,41,59,0.04); }

  /* Active filter chip */
  .sc-chip {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 4px 10px; border-radius: 99px;
    background: rgba(30,41,59,0.07); border: 1px solid ${T.border};
    font-size: 12px; font-weight: 600; color: ${T.primary};
    cursor: pointer; transition: all .15s;
  }
  .sc-chip:hover { background: rgba(239,68,68,0.08); border-color: rgba(239,68,68,0.3); color: ${T.accent}; }

  /* Mobile filter toggle */
  .sc-filter-toggle {
    display: none; align-items: center; gap: 7px;
    padding: 8px 14px; border-radius: 9px;
    border: 1.5px solid ${T.border}; background: ${T.card};
    font-size: 13px; font-weight: 600; color: ${T.primary};
    cursor: pointer; font-family: 'DM Sans',sans-serif;
  }

  /* Skeleton shimmer */
  @keyframes shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
  .sc-skeleton {
    background: linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%);
    background-size: 400px 100%; animation: shimmer 1.4s ease infinite;
    border-radius: 10px;
  }

  @keyframes dropIn { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  .sc-course-card { animation: fadeUp .25s ease both; }

  /* Filter section toggle */
  .sc-filter-section-btn {
    display: flex; align-items: center; justify-content: space-between;
    width: 100%; background: transparent; border: none;
    padding: 10px 0; cursor: pointer; font-family: 'DM Sans',sans-serif;
  }

  @media (max-width: 768px) {
    .sc-filter-toggle { display: flex !important; }
    .sc-sidebar { display: none; }
    .sc-sidebar.open { display: block !important; }
    .sc-course-card { flex-direction: column; }
    .sc-course-img { width: 100% !important; height: 180px !important; }
  }
`;

function createSearchParamsHelper(filterParams) {
  const queryParams = [];
  for (const [key, value] of Object.entries(filterParams)) {
    if (Array.isArray(value) && value.length > 0)
      queryParams.push(`${key}=${encodeURIComponent(value.join(","))}`);
  }
  return queryParams.join("&");
}

// Count active filters
function countActiveFilters(filters) {
  return Object.values(filters).reduce((a, v) => a + (Array.isArray(v) ? v.length : 0), 0);
}

export default function StudentViewCoursesPage() {
  const [sort, setSort] = useState("price-lowtohigh");
  const [filters, setFilters] = useState({});
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortOpen, setSortOpen] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState({});
  const sortRef = useRef(null);

  const { studentViewCoursesList, setStudentViewCoursesList, loadingState, setLoadingState } =
    useContext(StudentContext);
  const navigate = useNavigate();
  const { auth } = useContext(AuthContext);

  // Close sort dropdown on outside click
  useEffect(() => {
    const h = (e) => { if (sortRef.current && !sortRef.current.contains(e.target)) setSortOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  function handleFilterOnChange(getSectionId, getCurrentOption) {
    let cpyFilters = { ...filters };
    const indexOfCurrentSection = Object.keys(cpyFilters).indexOf(getSectionId);
    if (indexOfCurrentSection === -1) {
      cpyFilters = { ...cpyFilters, [getSectionId]: [getCurrentOption.id] };
    } else {
      const indexOfCurrentOption = cpyFilters[getSectionId].indexOf(getCurrentOption.id);
      if (indexOfCurrentOption === -1) cpyFilters[getSectionId].push(getCurrentOption.id);
      else cpyFilters[getSectionId].splice(indexOfCurrentOption, 1);
    }
    setFilters(cpyFilters);
    sessionStorage.setItem("filters", JSON.stringify(cpyFilters));
  }

  function removeFilter(sectionId, optionId) {
    const cpyFilters = { ...filters };
    cpyFilters[sectionId] = cpyFilters[sectionId].filter(id => id !== optionId);
    if (cpyFilters[sectionId].length === 0) delete cpyFilters[sectionId];
    setFilters(cpyFilters);
    sessionStorage.setItem("filters", JSON.stringify(cpyFilters));
  }

  function clearAllFilters() {
    setFilters({});
    sessionStorage.removeItem("filters");
  }

  async function fetchAllStudentViewCourses(filters, sort) {
    const query = new URLSearchParams({ ...filters, sortBy: sort });
    const response = await fetchStudentViewCourseListService(query);
    if (response?.success) {
      setStudentViewCoursesList(response?.data);
      setLoadingState(false);
    }
  }

  async function handleCourseNavigate(getCurrentCourseId) {
    const response = await checkCoursePurchaseInfoService(getCurrentCourseId, auth?.user?._id);
    if (response?.success) {
      navigate(response?.data ? `/course-progress/${getCurrentCourseId}` : `/course/details/${getCurrentCourseId}`);
    }
  }

  useEffect(() => {
    setSearchParams(new URLSearchParams(createSearchParamsHelper(filters)));
  }, [filters]);

  useEffect(() => {
    setSort("price-lowtohigh");
    setFilters(JSON.parse(sessionStorage.getItem("filters")) || {});
  }, []);

  useEffect(() => {
    if (filters !== null && sort !== null) fetchAllStudentViewCourses(filters, sort);
  }, [filters, sort]);

  useEffect(() => { return () => sessionStorage.removeItem("filters"); }, []);

  const currentSortLabel = sortOptions.find(s => s.id === sort)?.label || "Sort By";
  const activeFilterCount = countActiveFilters(filters);

  // Flatten active filters for chips
  const activeChips = [];
  for (const [sectionId, values] of Object.entries(filters)) {
    for (const optionId of values) {
      const label = filterOptions[sectionId]?.find(o => o.id === optionId)?.label;
      if (label) activeChips.push({ sectionId, optionId, label });
    }
  }

  return (
    <div className="sc-root" style={{ minHeight: "100vh", background: T.bg }}>
      <style>{CSS}</style>

      {/* ── PAGE HEADER ── */}
      <div style={{ borderBottom: `1px solid ${T.border}`, background: T.card }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "28px 24px 24px" }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: T.accent, textTransform: "uppercase", letterSpacing: "1px", marginBottom: 6 }}>
                Browse
              </div>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: T.primary, margin: 0, letterSpacing: "-0.5px" }}>
                All Courses
              </h1>
              <p style={{ fontSize: 14, color: T.muted, marginTop: 6 }}>
                Explore our full library and find your next skill
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {/* Mobile filter toggle */}
              <button className="sc-filter-toggle" onClick={() => setMobileFilterOpen(p => !p)}>
                <SlidersHorizontal size={14} />
                Filters
                {activeFilterCount > 0 && (
                  <span style={{ background: T.accent, color: "#fff", fontSize: 10, fontWeight: 800, width: 18, height: 18, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Sort dropdown */}
              <div ref={sortRef} style={{ position: "relative" }}>
                <button className="sc-sort-btn" onClick={() => setSortOpen(p => !p)}>
                  <ArrowUpDown size={13} />
                  {currentSortLabel}
                  <ChevronDown size={12} style={{ opacity: 0.5, transform: sortOpen ? "rotate(180deg)" : "rotate(0)", transition: "transform .2s" }} />
                </button>
                {sortOpen && (
                  <div className="sc-sort-menu">
                    <div style={{ padding: "8px 14px 6px", fontSize: 11, fontWeight: 700, color: T.subtle, textTransform: "uppercase", letterSpacing: "0.6px" }}>Sort by</div>
                    {sortOptions.map(s => (
                      <button
                        key={s.id}
                        className={`sc-sort-item${sort === s.id ? " active" : ""}`}
                        onClick={() => { setSort(s.id); setSortOpen(false); }}
                      >
                        {s.label}
                        {sort === s.id && <span style={{ width: 7, height: 7, borderRadius: "50%", background: T.accent, display: "inline-block" }} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <span style={{ fontSize: 13, fontWeight: 700, color: T.muted, padding: "8px 12px", background: "rgba(30,41,59,0.05)", borderRadius: 8 }}>
                {studentViewCoursesList.length} results
              </span>
            </div>
          </div>

          {/* Active filter chips */}
          {activeChips.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
              {activeChips.map(chip => (
                <button
                  key={`${chip.sectionId}-${chip.optionId}`}
                  className="sc-chip"
                  onClick={() => removeFilter(chip.sectionId, chip.optionId)}
                >
                  {chip.label}
                  <X size={11} />
                </button>
              ))}
              <button
                className="sc-chip"
                style={{ color: T.accent, borderColor: "rgba(239,68,68,0.25)", background: "rgba(239,68,68,0.06)" }}
                onClick={clearAllFilters}
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── BODY ── */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "28px 24px", display: "flex", gap: 28, alignItems: "flex-start" }}>

        {/* ── SIDEBAR FILTERS ── */}
        <aside
          className={`sc-sidebar${mobileFilterOpen ? " open" : ""}`}
          style={{ width: 232, flexShrink: 0, position: "sticky", top: 88 }}
        >
          <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, overflow: "hidden" }}>
            <div style={{ padding: "14px 16px 10px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: T.primary, display: "flex", alignItems: "center", gap: 7 }}>
                <SlidersHorizontal size={13} color={T.accent} />
                Filters
              </span>
              {activeFilterCount > 0 && (
                <button onClick={clearAllFilters} style={{ fontSize: 11, fontWeight: 700, color: T.accent, background: "rgba(239,68,68,0.08)", border: "none", borderRadius: 99, padding: "3px 10px", cursor: "pointer" }}>
                  Clear {activeFilterCount}
                </button>
              )}
            </div>

            {Object.keys(filterOptions).map((keyItem, idx) => {
              const isCollapsed = collapsedSections[keyItem];
              return (
                <div key={keyItem} style={{ borderBottom: idx < Object.keys(filterOptions).length - 1 ? `1px solid ${T.border}` : "none" }}>
                  <button
                    className="sc-filter-section-btn"
                    style={{ padding: "12px 16px" }}
                    onClick={() => setCollapsedSections(p => ({ ...p, [keyItem]: !p[keyItem] }))}
                  >
                    <span style={{ fontSize: 11, fontWeight: 700, color: T.primary, textTransform: "uppercase", letterSpacing: "0.7px" }}>
                      {keyItem}
                    </span>
                    <ChevronDown size={13} color={T.muted} style={{ transform: isCollapsed ? "rotate(-90deg)" : "rotate(0)", transition: "transform .2s" }} />
                  </button>
                  {!isCollapsed && (
                    <div style={{ padding: "0 8px 10px" }}>
                      {filterOptions[keyItem].map(option => {
                        const checked = !!(filters?.[keyItem]?.includes(option.id));
                        return (
                          <label
                            key={option.id}
                            className={`sc-filter-label${checked ? " checked" : ""}`}
                            onClick={() => handleFilterOnChange(keyItem, option)}
                          >
                            <div style={{
                              width: 16, height: 16, borderRadius: 5, flexShrink: 0,
                              border: `1.5px solid ${checked ? T.accent : T.border}`,
                              background: checked ? T.accent : "transparent",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              transition: "all .15s",
                            }}>
                              {checked && <svg width="9" height="7" viewBox="0 0 9 7" fill="none"><path d="M1 3.5L3.5 6L8 1" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                            </div>
                            {option.label}
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* ── COURSE LIST ── */}
        <main style={{ flex: 1, minWidth: 0 }}>
          {studentViewCoursesList && studentViewCoursesList.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {studentViewCoursesList.map((courseItem, i) => (
                <div
                  key={courseItem?._id}
                  className="sc-course-card"
                  style={{ animationDelay: `${i * 40}ms` }}
                  onClick={() => handleCourseNavigate(courseItem?._id)}
                >
                  {/* Thumbnail */}
                  <div
                    className="sc-course-img"
                    style={{ width: 220, height: 148, flexShrink: 0, overflow: "hidden", background: "#F1F5F9" }}
                  >
                    <img
                      src={courseItem?.image}
                      alt={courseItem?.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform .3s" }}
                      onMouseEnter={e => e.target.style.transform = "scale(1.04)"}
                      onMouseLeave={e => e.target.style.transform = "scale(1)"}
                    />
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, padding: "18px 20px", display: "flex", flexDirection: "column", justifyContent: "space-between", minWidth: 0 }}>
                    <div>
                      {/* Level badge */}
                      <span style={{ fontSize: 10, fontWeight: 700, color: T.accent, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.18)", padding: "2px 9px", borderRadius: 99, textTransform: "uppercase", letterSpacing: "0.6px" }}>
                        {courseItem?.level}
                      </span>

                      <h2 style={{ fontSize: 16, fontWeight: 700, color: T.primary, margin: "8px 0 4px", lineHeight: 1.35, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                        {courseItem?.title}
                      </h2>

                      <p style={{ fontSize: 12, color: T.muted, margin: 0 }}>
                        by <span style={{ fontWeight: 600, color: T.primary }}>{courseItem?.instructorName}</span>
                      </p>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14, flexWrap: "wrap", gap: 8 }}>
                      {/* Lectures */}
                      <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: T.muted, fontWeight: 500 }}>
                        <BookOpen size={13} color={T.muted} />
                        {courseItem?.curriculum?.length} {courseItem?.curriculum?.length === 1 ? "Lecture" : "Lectures"}
                      </div>

                      {/* Price */}
                      <div style={{ fontSize: 18, fontWeight: 800, color: T.primary, letterSpacing: "-0.3px" }}>
                        ${courseItem?.pricing}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : loadingState ? (
            /* Skeleton */
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[1, 2, 3, 4].map(i => (
                <div key={i} style={{ display: "flex", gap: 0, background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, overflow: "hidden", height: 148 }}>
                  <div className="sc-skeleton" style={{ width: 220, flexShrink: 0 }} />
                  <div style={{ flex: 1, padding: "18px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
                    <div className="sc-skeleton" style={{ height: 14, width: "30%", borderRadius: 99 }} />
                    <div className="sc-skeleton" style={{ height: 18, width: "75%" }} />
                    <div className="sc-skeleton" style={{ height: 13, width: "45%" }} />
                    <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between" }}>
                      <div className="sc-skeleton" style={{ height: 13, width: 80 }} />
                      <div className="sc-skeleton" style={{ height: 20, width: 55 }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Empty state */
            <div style={{ textAlign: "center", padding: "64px 24px", background: T.card, border: `1px solid ${T.border}`, borderRadius: 16 }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: "rgba(30,41,59,0.06)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                <BookOpen size={24} color={T.muted} />
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: T.primary, margin: "0 0 8px" }}>No courses found</h2>
              <p style={{ fontSize: 14, color: T.muted, margin: "0 0 20px" }}>Try adjusting your filters or search terms</p>
              {activeFilterCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  style={{ padding: "9px 20px", background: T.accent, color: "#fff", border: "none", borderRadius: 9, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}