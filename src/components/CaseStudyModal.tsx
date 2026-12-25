import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  Loader2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type {
  ArchitectureLayerId,
  ArchitectureNode,
  MetricCategory,
  ProjectCategory,
  ProjectItem,
} from '../data/siteData';

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

type ModalSectionTab = 'overview' | 'metrics' | 'architecture';

const PROJECT_CATEGORY_FILTERS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Business Sites' },
  { id: 'application', label: 'Web Apps' },
  { id: 'redesign', label: 'Redesigns' },
];

const METRIC_FILTERS: { id: MetricCategory; label: string }[] = [
  { id: 'all', label: 'All Metrics' },
  { id: 'performance', label: 'Performance' },
  { id: 'reliability', label: 'Reliability' },
  { id: 'security', label: 'Security' },
  { id: 'efficiency', label: 'Efficiency' },
];

const LAYER_FILTERS: { id: ArchitectureLayerId; label: string; color: string }[] = [
  { id: 'all', label: 'All Layers', color: '#C8D2DF' },
  { id: 'client', label: 'Client / Edge', color: '#21C5E8' },
  { id: 'api', label: 'API / Logic', color: '#168BFF' },
  { id: 'security', label: 'Security', color: '#38bdf8' },
  { id: 'data', label: 'Data / Sync', color: '#94a3b8' },
];

const LAYER_STROKE: Record<Exclude<ArchitectureLayerId, 'all'>, string> = {
  client: '#21C5E8',
  api: '#168BFF',
  security: '#38bdf8',
  data: '#C8D2DF',
};

interface CaseStudyModalProps {
  projects: ProjectItem[];
  activeProject: ProjectItem | null;
  onSelectProject: (project: ProjectItem) => void;
  onClose: () => void;
  savedIds: Set<string>;
  onToggleSave: (project: ProjectItem) => Promise<void>;
  savingId: string | null;
  bookmarkFeedback: string;
}

export function CaseStudyModal({
  projects,
  activeProject,
  onSelectProject,
  onClose,
  savedIds,
  onToggleSave,
  savingId,
  bookmarkFeedback,
}: CaseStudyModalProps) {
  const prefersReduced = useReducedMotion();
  const [sectionTab, setSectionTab] = useState<ModalSectionTab>('overview');
  const [categoryFilter, setCategoryFilter] = useState<ProjectCategory>('all');
  const [metricFilter, setMetricFilter] = useState<MetricCategory>('all');
  const [layerFilter, setLayerFilter] = useState<ArchitectureLayerId>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeProject) return;
    setMetricFilter('all');
    setLayerFilter('all');
    setSelectedNodeId(activeProject.caseStudy.nodes[0]?.id ?? null);
  }, [activeProject?.id]);

  useEffect(() => {
    if (!activeProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeProject, onClose]);

  const filteredModalProjects = useMemo(() => {
    if (categoryFilter === 'all') return projects;
    return projects.filter((p) => p.category === categoryFilter);
  }, [projects, categoryFilter]);

  const activeIndex = activeProject
    ? filteredModalProjects.findIndex((p) => p.id === activeProject.id)
    : -1;

  const handleCycleProject = (dir: -1 | 1) => {
    if (filteredModalProjects.length === 0) return;
    const safeIdx = activeIndex >= 0 ? activeIndex : 0;
    const nextIdx = (safeIdx + dir + filteredModalProjects.length) % filteredModalProjects.length;
    onSelectProject(filteredModalProjects[nextIdx]);
  };

  const visibleMetrics = useMemo(() => {
    if (!activeProject) return [];
    if (metricFilter === 'all') return activeProject.caseStudy.metrics;
    return activeProject.caseStudy.metrics.filter((m) => m.category === metricFilter);
  }, [activeProject, metricFilter]);

  const selectedNode: ArchitectureNode | null = useMemo(() => {
    if (!activeProject) return null;
    return (
      activeProject.caseStudy.nodes.find((n) => n.id === selectedNodeId) ??
      activeProject.caseStudy.nodes[0] ??
      null
    );
  }, [activeProject, selectedNodeId]);

  const nodeMap = useMemo(() => {
    const map = new Map<string, ArchitectureNode>();
    if (!activeProject) return map;
    for (const n of activeProject.caseStudy.nodes) {
      map.set(n.id, n);
    }
    return map;
  }, [activeProject]);

  const isSaved = activeProject ? savedIds.has(activeProject.id) : false;
  const isSaving = activeProject ? savingId === activeProject.id : false;

  return (
    <AnimatePresence>
      {activeProject && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-modal-title"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#010611]/88 p-3 backdrop-blur-md sm:items-center sm:p-6"
        >
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 14 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 10 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            onClick={(event) => event.stopPropagation()}
            className="relative my-auto flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#C8D2DF]/18 bg-[#040c1b] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.85)]"
          >
            {/* Top Header */}
            <div className="flex flex-col gap-4 border-b border-[#C8D2DF]/12 bg-[#020817] px-5 py-5 sm:px-7">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#C8D2DF]/68">
                    <span className="font-mono tabular-nums text-[#21C5E8]">
                      {activeProject.index}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeProject.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#C8D2DF]/80">{activeProject.approvalStatus}</span>
                  </div>
                  <h2
                    id="case-study-modal-title"
                    className="mt-1.5 font-display text-xl font-bold tracking-tight text-white sm:text-2xl"
                  >
                    {activeProject.title}
                  </h2>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => void onToggleSave(activeProject)}
                    aria-pressed={isSaved}
                    title={isSaved ? 'Remove bookmark' : 'Save blueprint locally'}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8] disabled:opacity-60 ${
                      isSaved
                        ? 'border-[#21C5E8]/60 bg-[#21C5E8]/14 text-[#21C5E8]'
                        : 'border-[#C8D2DF]/18 bg-white/[0.03] text-[#C8D2DF] hover:border-[#21C5E8]/50 hover:text-white'
                    }`}
                  >
                    {isSaving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : isSaved ? (
                      <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save Blueprint'}</span>
                  </button>

                  <button
                    type="button"
                    aria-label="Close case study modal"
                    onClick={onClose}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#C8D2DF]/18 text-[#C8D2DF] transition-colors hover:border-white/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {bookmarkFeedback && (
                <p className="text-xs text-[#21C5E8]" role="status">
                  {bookmarkFeedback}
                </p>
              )}

              {/* Dual Navigation Row: Modal Section Tabs + Cross-Project Category Filter */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div
                  role="tablist"
                  aria-label="Case study sections"
                  className="inline-flex w-fit items-center gap-1 rounded-lg border border-[#C8D2DF]/12 bg-[#061024] p-1"
                >
                  {(
                    [
                      { id: 'overview', label: 'Overview' },
                      { id: 'metrics', label: 'Metrics & Targets' },
                      { id: 'architecture', label: 'Architecture' },
                    ] as const
                  ).map((tab) => {
                    const selected = sectionTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setSectionTab(tab.id)}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8] ${
                          selected
                            ? 'bg-[#168BFF] text-white'
                            : 'text-[#C8D2DF]/78 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Quick Cross-Project Filter & Switcher */}
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="group"
                    aria-label="Filter blueprints inside modal"
                    className="hidden md:flex items-center gap-1"
                  >
                    {PROJECT_CATEGORY_FILTERS.map((cat) => {
                      const active = categoryFilter === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setCategoryFilter(cat.id);
                            const nextList =
                              cat.id === 'all'
                                ? projects
                                : projects.filter((p) => p.category === cat.id);
                            if (
                              nextList.length > 0 &&
                              !nextList.some((p) => p.id === activeProject.id)
                            ) {
                              onSelectProject(nextList[0]);
                            }
                          }}
                          className={`rounded-md px-2.5 py-1 text-xs whitespace-nowrap transition-colors ${
                            active
                              ? 'bg-[#21C5E8]/16 text-[#21C5E8]'
                              : 'text-[#C8D2DF]/60 hover:text-white'
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>

                  {filteredModalProjects.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCycleProject(-1)}
                        aria-label="Previous case study"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#C8D2DF]/16 text-[#C8D2DF] hover:border-[#21C5E8]/55 hover:text-white"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="font-mono text-xs tabular-nums text-[#C8D2DF]/68">
                        {activeIndex >= 0 ? activeIndex + 1 : 1}/{filteredModalProjects.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCycleProject(1)}
                        aria-label="Next case study"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#C8D2DF]/16 text-[#C8D2DF] hover:border-[#21C5E8]/55 hover:text-white"
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7 sm:py-7">
              <AnimatePresence mode="wait">
                {sectionTab === 'overview' && (
                  <motion.div
                    key={`${activeProject.id}-overview`}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className="space-y-7"
                  >
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div className="rounded-xl border border-[#C8D2DF]/12 bg-[#061024]/70 p-5">
                        <h3 className="text-xs font-semibold tracking-wide text-[#21C5E8]">
                          Problem &amp; Challenge
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-[#C8D2DF]/86">
                          {activeProject.caseStudy.challenge}
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#C8D2DF]/12 bg-[#061024]/70 p-5">
                        <h3 className="text-xs font-semibold tracking-wide text-[#21C5E8]">
                          Engineering Approach
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-[#C8D2DF]/86">
                          {activeProject.caseStudy.approach}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                      <div className="md:col-span-7">
                        <h3 className="text-xs font-semibold tracking-wide text-[#C8D2DF]/65">
                          Core Blueprint Deliverables
                        </h3>
                        <ul className="mt-3.5 space-y-2.5 text-sm text-[#C8D2DF]/88">
                          {activeProject.caseStudy.deliverables.map((item) => (
                            <li key={item} className="flex items-start gap-2.5">
                              <Check
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#21C5E8]"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="md:col-span-5 space-y-4">
                        <div>
                          <h3 className="text-xs font-semibold tracking-wide text-[#C8D2DF]/65">
                            Planned Stack
                          </h3>
                          <p className="mt-2 text-sm text-white">
                            {activeProject.technologies.join(' · ')}
                          </p>
                        </div>
                        <div className="border-t border-[#C8D2DF]/10 pt-4">
                          <h3 className="text-xs font-semibold tracking-wide text-[#C8D2DF]/65">
                            Timeline Policy
                          </h3>
                          <p className="mt-1.5 text-sm text-[#C8D2DF]/80">
                            {activeProject.caseStudy.durationEstimate}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl border border-[#C8D2DF]/14 bg-[#020817] p-4 text-xs leading-relaxed text-[#C8D2DF]/78">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#21C5E8]" aria-hidden="true" />
                      <span>{activeProject.note}</span>
                    </div>
                  </motion.div>
                )}

                {sectionTab === 'metrics' && (
                  <motion.div
                    key={`${activeProject.id}-metrics`}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className="space-y-6"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div
                        role="tablist"
                        aria-label="Filter metrics by dimension"
                        className="flex flex-wrap items-center gap-1.5"
                      >
                        {METRIC_FILTERS.map((mf) => {
                          const selected = metricFilter === mf.id;
                          return (
                            <button
                              key={mf.id}
                              type="button"
                              role="tab"
                              aria-selected={selected}
                              onClick={() => setMetricFilter(mf.id)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8] ${
                                selected
                                  ? 'bg-[#168BFF] text-white'
                                  : 'border border-[#C8D2DF]/14 bg-[#061024]/70 text-[#C8D2DF]/78 hover:border-[#21C5E8]/45 hover:text-white'
                              }`}
                            >
                              {mf.label}
                            </button>
                          );
                        })}
                      </div>
                      <span className="text-xs text-[#C8D2DF]/60">
                        Design Target Benchmarks
                      </span>
                    </div>

                    {/* Metric Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {visibleMetrics.map((metric) => (
                        <div
                          key={metric.id}
                          className="rounded-xl border border-[#C8D2DF]/14 bg-[#061024]/75 p-5"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs text-[#C8D2DF]/65">
                            <span className="capitalize">{metric.category}</span>
                            <span className="font-mono tabular-nums">{metric.unit}</span>
                          </div>
                          <h3 className="mt-2 font-display text-base font-semibold text-white">
                            {metric.label}
                          </h3>
                          <div className="mt-3 flex items-baseline gap-3">
                            <span className="font-mono text-2xl font-bold tabular-nums text-[#21C5E8]">
                              {metric.target}
                            </span>
                            <span className="font-mono text-xs tabular-nums text-[#C8D2DF]/55">
                              vs {metric.baseline} baseline
                            </span>
                          </div>

                          {/* Baseline vs Target Comparative Track */}
                          <div className="mt-4 space-y-2">
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#C8D2DF]/10">
                              <motion.div
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: metric.baselineScore / 100 }}
                                transition={{ duration: 0.45, ease: EASE_OUT }}
                                style={{ transformOrigin: '0% 50%' }}
                                className="h-full w-full bg-[#C8D2DF]/35"
                              />
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-[#168BFF]/12">
                              <motion.div
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: metric.targetScore / 100 }}
                                transition={{ duration: 0.55, delay: 0.06, ease: EASE_OUT }}
                                style={{ transformOrigin: '0% 50%' }}
                                className="h-full w-full bg-gradient-to-r from-[#168BFF] to-[#21C5E8]"
                              />
                            </div>
                          </div>

                          <p className="mt-3 text-xs leading-relaxed text-[#C8D2DF]/74">
                            {metric.note}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* SVG Comparison Chart */}
                    <div className="rounded-xl border border-[#C8D2DF]/12 bg-[#020817] p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-white">
                          Relative Architecture Readiness Index (Baseline vs Target)
                        </span>
                        <div className="flex items-center gap-4 text-[#C8D2DF]/70">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-sm bg-[#C8D2DF]/40" />
                            Baseline
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-sm bg-[#21C5E8]" />
                            Target
                          </span>
                        </div>
                      </div>
                      <svg
                        viewBox={`0 0 640 ${Math.max(120, visibleMetrics.length * 46 + 16)}`}
                        className="mt-4 w-full"
                        role="img"
                        aria-label="Bar chart comparing baseline versus target readiness thresholds"
                      >
                        {visibleMetrics.map((m, idx) => {
                          const y = 14 + idx * 46;
                          return (
                            <g key={m.id}>
                              <text
                                x={0}
                                y={y + 13}
                                fill="#C8D2DF"
                                fontSize="12"
                                fontFamily="DM Sans, sans-serif"
                              >
                                {m.label}
                              </text>
                              <rect
                                x={210}
                                y={y + 2}
                                width={380}
                                height={7}
                                rx={3.5}
                                fill="rgba(200,210,223,0.08)"
                              />
                              <rect
                                x={210}
                                y={y + 2}
                                width={(m.baselineScore / 100) * 380}
                                height={7}
                                rx={3.5}
                                fill="rgba(200,210,223,0.4)"
                              />
                              <rect
                                x={210}
                                y={y + 14}
                                width={380}
                                height={8}
                                rx={4}
                                fill="rgba(22,139,255,0.12)"
                              />
                              <rect
                                x={210}
                                y={y + 14}
                                width={(m.targetScore / 100) * 380}
                                height={8}
                                rx={4}
                                fill="#21C5E8"
                              />
                              <text
                                x={635}
                                y={y + 21}
                                textAnchor="end"
                                fill="#21C5E8"
                                fontSize="11"
                                fontFamily="IBM Plex Mono, monospace"
                              >
                                {m.targetScore}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl border border-[#C8D2DF]/12 bg-[#020817] p-4 text-xs leading-relaxed text-[#C8D2DF]/74">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#21C5E8]" aria-hidden="true" />
                      <span>{activeProject.caseStudy.verificationNote}</span>
                    </div>
                  </motion.div>
                )}

                {sectionTab === 'architecture' && (
                  <motion.div
                    key={`${activeProject.id}-arch`}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className="space-y-5"
                  >
                    {/* Layer filter buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div
                        role="tablist"
                        aria-label="Filter architecture diagram layers"
                        className="flex flex-wrap items-center gap-1.5"
                      >
                        {LAYER_FILTERS.map((lf) => {
                          const selected = layerFilter === lf.id;
                          return (
                            <button
                              key={lf.id}
                              type="button"
                              role="tab"
                              aria-selected={selected}
                              onClick={() => setLayerFilter(lf.id)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8] ${
                                selected
                                  ? 'bg-[#168BFF] text-white'
                                  : 'border border-[#C8D2DF]/14 bg-[#061024]/70 text-[#C8D2DF]/78 hover:border-[#21C5E8]/45 hover:text-white'
                              }`}
                            >
                              {lf.label}
                            </button>
                          );
                        })}
                      </div>
                      <span className="text-xs text-[#C8D2DF]/60">
                        Select any node to inspect details
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                      {/* Interactive SVG Architecture Graph */}
                      <div className="overflow-hidden rounded-xl border border-[#C8D2DF]/14 bg-[#020817] p-3 lg:col-span-8">
                        <svg
                          viewBox="0 0 680 340"
                          className="w-full"
                          role="img"
                          aria-label={`Interactive system architecture diagram for ${activeProject.title}`}
                        >
                          <defs>
                            <marker
                              id="archArrow"
                              viewBox="0 0 10 10"
                              refX="9"
                              refY="5"
                              markerWidth="6"
                              markerHeight="6"
                              orient="auto-start-reverse"
                            >
                              <path d="M 0 0 L 10 5 L 0 10 z" fill="#21C5E8" />
                            </marker>
                            <marker
                              id="archArrowMuted"
                              viewBox="0 0 10 10"
                              refX="9"
                              refY="5"
                              markerWidth="6"
                              markerHeight="6"
                              orient="auto-start-reverse"
                            >
                              <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(200,210,223,0.3)" />
                            </marker>
                          </defs>

                          {/* Subtle blueprint grid */}
                          <pattern
                            id="archGrid"
                            width="32"
                            height="32"
                            patternUnits="userSpaceOnUse"
                          >
                            <path
                              d="M 32 0 L 0 0 0 32"
                              fill="none"
                              stroke="rgba(200,210,223,0.045)"
                              strokeWidth="1"
                            />
                          </pattern>
                          <rect width="680" height="340" fill="url(#archGrid)" />

                          {/* Edges */}
                          {activeProject.caseStudy.edges.map((edge) => {
                            const fromNode = nodeMap.get(edge.from);
                            const toNode = nodeMap.get(edge.to);
                            if (!fromNode || !toNode) return null;

                            const isConnectedToSelected =
                              selectedNode?.id === fromNode.id || selectedNode?.id === toNode.id;
                            const layerVisible =
                              layerFilter === 'all' ||
                              fromNode.layer === layerFilter ||
                              toNode.layer === layerFilter;
                            const highlighted = isConnectedToSelected && layerVisible;

                            const dx = toNode.x - fromNode.x;
                            const x1 = dx > 0 ? fromNode.x + 76 : dx < 0 ? fromNode.x - 76 : fromNode.x;
                            const y1 = dx === 0 ? (toNode.y > fromNode.y ? fromNode.y + 30 : fromNode.y - 30) : fromNode.y;
                            const x2 = dx > 0 ? toNode.x - 76 : dx < 0 ? toNode.x + 76 : toNode.x;
                            const y2 = dx === 0 ? (toNode.y > fromNode.y ? toNode.y - 30 : toNode.y + 30) : toNode.y;

                            const midX = (x1 + x2) / 2;
                            const midY = (y1 + y2) / 2;

                            return (
                              <g key={`${edge.from}-${edge.to}`} opacity={layerVisible ? 1 : 0.2}>
                                <line
                                  x1={x1}
                                  y1={y1}
                                  x2={x2}
                                  y2={y2}
                                  stroke={highlighted ? '#21C5E8' : 'rgba(200,210,223,0.28)'}
                                  strokeWidth={highlighted ? 2.2 : 1.4}
                                  markerEnd={highlighted ? 'url(#archArrow)' : 'url(#archArrowMuted)'}
                                />
                                <rect
                                  x={midX - 28}
                                  y={midY - 9}
                                  width={56}
                                  height={18}
                                  rx={4}
                                  fill="#040c1b"
                                  stroke={highlighted ? '#21C5E8' : 'rgba(200,210,223,0.16)'}
                                  strokeWidth={0.8}
                                />
                                <text
                                  x={midX}
                                  y={midY + 3.5}
                                  textAnchor="middle"
                                  fill={highlighted ? '#21C5E8' : '#C8D2DF'}
                                  fontSize="9.5"
                                  fontFamily="IBM Plex Mono, monospace"
                                >
                                  {edge.label}
                                </text>
                              </g>
                            );
                          })}

                          {/* Clickable Nodes */}
                          {activeProject.caseStudy.nodes.map((node) => {
                            const isSelected = selectedNode?.id === node.id;
                            const isDimmed = layerFilter !== 'all' && node.layer !== layerFilter;
                            const stroke = LAYER_STROKE[node.layer];

                            return (
                              <g
                                key={node.id}
                                transform={`translate(${node.x - 76}, ${node.y - 30})`}
                                onClick={() => setSelectedNodeId(node.id)}
                                role="button"
                                tabIndex={0}
                                aria-label={`Inspect architecture node ${node.label}`}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    setSelectedNodeId(node.id);
                                  }
                                }}
                                style={{ cursor: 'pointer', opacity: isDimmed ? 0.28 : 1 }}
                                className="transition-opacity focus:outline-none"
                              >
                                <rect
                                  width={152}
                                  height={60}
                                  rx={10}
                                  fill={isSelected ? '#0b1e3d' : '#061024'}
                                  stroke={isSelected ? '#21C5E8' : stroke}
                                  strokeOpacity={isSelected ? 1 : 0.45}
                                  strokeWidth={isSelected ? 2 : 1.1}
                                />
                                <text
                                  x={76}
                                  y={26}
                                  textAnchor="middle"
                                  fill="#FFFFFF"
                                  fontSize="12.5"
                                  fontWeight="600"
                                  fontFamily="Plus Jakarta Sans, sans-serif"
                                >
                                  {node.label}
                                </text>
                                <text
                                  x={76}
                                  y={44}
                                  textAnchor="middle"
                                  fill={isSelected ? '#21C5E8' : '#C8D2DF'}
                                  fontSize="10"
                                  fontFamily="IBM Plex Mono, monospace"
                                  opacity={isSelected ? 1 : 0.72}
                                >
                                  {node.subtitle}
                                </text>
                              </g>
                            );
                          })}
                        </svg>
                      </div>

                      {/* Node Inspector Panel */}
                      <div className="rounded-xl border border-[#C8D2DF]/14 bg-[#061024]/75 p-5 lg:col-span-4">
                        {selectedNode ? (
                          <div className="space-y-4">
                            <div>
                              <p className="text-xs font-medium capitalize text-[#21C5E8]">
                                {selectedNode.layer} Layer
                              </p>
                              <h3 className="mt-1 font-display text-lg font-bold text-white">
                                {selectedNode.label}
                              </h3>
                              <p className="mt-0.5 font-mono text-xs text-[#C8D2DF]/65">
                                {selectedNode.protocol}
                              </p>
                            </div>

                            <div className="border-t border-[#C8D2DF]/10 pt-3.5">
                              <p className="text-xs font-semibold text-[#C8D2DF]/60">
                                Responsibility
                              </p>
                              <p className="mt-1.5 text-sm leading-relaxed text-[#C8D2DF]/86">
                                {selectedNode.responsibility}
                              </p>
                            </div>

                            <div className="border-t border-[#C8D2DF]/10 pt-3.5">
                              <p className="text-xs font-semibold text-[#C8D2DF]/60">
                                Technology
                              </p>
                              <p className="mt-1 text-xs font-medium text-white">
                                {selectedNode.tech}
                              </p>
                            </div>

                            <div className="border-t border-[#C8D2DF]/10 pt-3.5">
                              <p className="text-xs font-semibold text-[#C8D2DF]/60">
                                Resilience &amp; Safeguards
                              </p>
                              <p className="mt-1.5 text-xs leading-relaxed text-[#C8D2DF]/78">
                                {selectedNode.resilience}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-[#C8D2DF]/70">
                            Click any component in the diagram to inspect its role and safeguards.
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer Action Bar */}
            <div className="flex flex-col gap-3 border-t border-[#C8D2DF]/12 bg-[#020817] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <p className="text-xs text-[#C8D2DF]/65">
                Saved blueprints are stored locally in your browser.
              </p>
              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-[#C8D2DF]/22 px-4 py-2 text-xs font-semibold text-[#C8D2DF] transition-colors hover:border-white/40 hover:text-white"
                >
                  Close
                </button>
                <Link
                  to={`/contact?service=${encodeURIComponent(
                    activeProject.category === 'redesign'
                      ? 'Website Redesign'
                      : activeProject.category === 'application'
                        ? 'Web Application Development (Custom quotation)'
                        : 'Business Website Package (₹9,999)'
                  )}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#168BFF] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
                >
                  <span>Request Similar Build</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
