import { ArrowRight, BookmarkCheck, ExternalLink, Github, Layers } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { CaseStudyModal } from '../components/CaseStudyModal';
import { ClientStoriesCarousel } from '../components/ClientStoriesCarousel';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { ProjectVisual } from '../components/ProjectVisual';
import { PROJECTS, type ProjectCategory, type ProjectItem } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';

const BOOKMARKS_STORAGE_KEY = 'dt_saved_blueprints';

const CATEGORY_TABS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Entries' },
  { id: 'web', label: 'Business Websites' },
  { id: 'application', label: 'Web Applications' },
  { id: 'redesign', label: 'Redesigns' },
];

function loadLocalBookmarks(): Set<string> {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((v): v is string => typeof v === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

export function ProjectsPage() {
  usePageSEO({
    title: 'Our Projects',
    description:
      'Explore DEEP TECHNOLOGIES reference architecture blueprints with an interactive filterable case study modal, design target metrics, and system diagrams.',
  });

  const [activeTab, setActiveTab] = useState<ProjectCategory>('all');
  const [inspectProject, setInspectProject] = useState<ProjectItem | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(() => loadLocalBookmarks());
  const [bookmarkFeedback, setBookmarkFeedback] = useState('');

  const showFeedback = useCallback((msg: string) => {
    setBookmarkFeedback(msg);
    window.setTimeout(() => setBookmarkFeedback(''), 3200);
  }, []);

  const handleToggleSave = useCallback(
    async (project: ProjectItem) => {
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (next.has(project.id)) {
          next.delete(project.id);
          showFeedback('Removed from saved blueprints.');
        } else {
          next.add(project.id);
          showFeedback('Saved blueprint locally on this device.');
        }
        try {
          window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(Array.from(next)));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    [showFeedback]
  );

  const visibleProjects =
    activeTab === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === activeTab);

  return (
    <PageTransition>
      <PageHero seed={5510}>
        <p className="text-xs font-medium tracking-[0.16em] text-[#21C5E8]">Our Projects</p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-white">
          Portfolio structure built for verified work.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#C8D2DF]/82 sm:text-lg">
          We only publish client case studies, live URLs, and repositories once written approval
          is in place. Select any blueprint below to open the interactive case study modal with
          target metrics and layered architecture diagrams.
        </p>

        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="mt-10 flex flex-wrap items-center gap-2"
        >
          {CATEGORY_TABS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8] ${
                  selected
                    ? 'bg-[#168BFF] text-white'
                    : 'border border-[#C8D2DF]/16 bg-[#061024]/70 text-[#C8D2DF]/85 hover:border-[#21C5E8]/45 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </PageHero>

      <section className="bg-[#020817] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project, idx) => {
              const isSaved = savedIds.has(project.id);
              return (
                <RevealBlock key={project.id} delay={idx * 0.04}>
                  <article className="surface-card-interactive flex h-full flex-col overflow-hidden rounded-2xl">
                    <button
                      type="button"
                      onClick={() => setInspectProject(project)}
                      aria-label={`Open case study modal for ${project.title}`}
                      className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#21C5E8]"
                    >
                      <ProjectVisual variant={project.visualVariant} title={project.title} />
                    </button>

                    <div className="flex flex-1 flex-col justify-between p-7">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#C8D2DF]/68">
                          <span className="font-mono tabular-nums">{project.index}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.categoryLabel}</span>
                          {isSaved && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-[#21C5E8]">
                                <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                Saved
                              </span>
                            </>
                          )}
                        </div>

                        <h2 className="mt-3 font-display text-xl font-semibold text-white">
                          {project.title}
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-[#C8D2DF]/78">
                          {project.description}
                        </p>

                        <p className="mt-5 text-xs text-[#C8D2DF]/65">
                          {project.technologies.join(' · ')}
                        </p>
                      </div>

                      <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[#C8D2DF]/10 pt-5">
                        <button
                          type="button"
                          onClick={() => setInspectProject(project)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#168BFF] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#21C5E8] hover:text-[#010611] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#21C5E8]"
                        >
                          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Inspect Case Study</span>
                        </button>

                        {project.liveDemoUrl ? (
                          <a
                            href={project.liveDemoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8D2DF]/22 px-3.5 py-2 text-xs font-semibold text-[#C8D2DF] transition-colors hover:border-white/40 hover:text-white"
                          >
                            <span>Live Demo</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        ) : project.githubUrl ? (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8D2DF]/22 px-3.5 py-2 text-xs font-semibold text-[#C8D2DF] transition-colors hover:border-white/40 hover:text-white"
                          >
                            <Github className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>GitHub</span>
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs text-[#C8D2DF]/52">
                            Pending approval
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                </RevealBlock>
              );
            })}
          </div>

          <RevealBlock className="mt-14 flex flex-col gap-5 rounded-2xl border border-[#C8D2DF]/14 bg-[#061024]/70 p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
            <div>
              <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                Want to discuss your own project build?
              </h2>
              <p className="mt-1.5 text-sm text-[#C8D2DF]/78">
                Share your requirements and we will prepare a clear plan and quotation.
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#168BFF] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
            >
              <span>Start a Project</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </RevealBlock>
        </div>
      </section>

      {/* VERIFIED CLIENT STORIES & CASE STUDIES CAROUSEL */}
      <ClientStoriesCarousel context="projects" />

      {/* Interactive Filterable Case Study Modal with Metrics & Architecture Diagrams */}
      <CaseStudyModal
        projects={PROJECTS}
        activeProject={inspectProject}
        onSelectProject={setInspectProject}
        onClose={() => setInspectProject(null)}
        savedIds={savedIds}
        onToggleSave={handleToggleSave}
        savingId={null}
        bookmarkFeedback={bookmarkFeedback}
      />
    </PageTransition>
  );
}
