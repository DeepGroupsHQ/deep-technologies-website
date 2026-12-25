import { ArrowRight, ExternalLink, Github, Layers } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CaseStudyModal } from '../components/CaseStudyModal';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { ProjectVisual } from '../components/ProjectVisual';
import { useSiteContent } from '../contexts/SiteContentContext';
import { PROJECTS, type ProjectCategory, type ProjectItem } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';

const CATEGORY_TABS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'web', label: 'Business Websites' },
  { id: 'application', label: 'Web Applications' },
  { id: 'redesign', label: 'Redesigns' },
];

export function ProjectsPage() {
  usePageSEO({
    title: 'Portfolio — DEEP TECHNOLOGIES',
    description:
      'Explore DEEP TECHNOLOGIES reference website architectures and completed project showcases.',
  });

  const { portfolioProjects } = useSiteContent();
  const [activeTab, setActiveTab] = useState<ProjectCategory>('all');
  const [inspectProject, setInspectProject] = useState<ProjectItem | null>(null);

  const resolvedProjects = useMemo<ProjectItem[]>(() => {
    const visualOrder: ProjectItem['visualVariant'][] = ['corporate', 'portal', 'automation'];
    const fallbackTemplate = PROJECTS[0];
    return portfolioProjects.map((managed, idx) => {
      const base = PROJECTS.find((p) => p.id === managed.id);
      if (base) {
        return {
          ...base,
          title: managed.title,
          category:
            managed.category === 'web' ||
            managed.category === 'application' ||
            managed.category === 'redesign'
              ? managed.category
              : base.category,
          categoryLabel: managed.categoryLabel || base.categoryLabel,
          description: managed.description,
          technologies: managed.technologies,
          liveDemoUrl: managed.liveDemoUrl ?? base.liveDemoUrl,
        };
      }
      const safeCategory: Exclude<ProjectCategory, 'all'> =
        managed.category === 'application' || managed.category === 'redesign'
          ? managed.category
          : 'web';
      return {
        ...fallbackTemplate,
        id: managed.id,
        index: String(idx + 1).padStart(2, '0'),
        title: managed.title,
        category: safeCategory,
        categoryLabel:
          managed.categoryLabel ||
          (safeCategory === 'application'
            ? 'Web Application'
            : safeCategory === 'redesign'
              ? 'Redesign'
              : 'Business Website'),
        description: managed.description,
        technologies: managed.technologies,
        liveDemoUrl: managed.liveDemoUrl ?? '',
        githubUrl: '',
        visualVariant: visualOrder[idx % visualOrder.length],
      };
    });
  }, [portfolioProjects]);

  const visibleProjects =
    activeTab === 'all'
      ? resolvedProjects
      : resolvedProjects.filter((p) => p.category === activeTab);

  return (
    <PageTransition>
      <PageHero seed={5510}>
        <p className="text-xs font-semibold tracking-[0.16em] text-theme-accent-text">Portfolio</p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-theme-heading">
          Selected architectures and website builds.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-theme-secondary sm:text-lg">
          Select any entry below to inspect the structure, target performance goals, and technical
          stack. Client projects are published only after written approval.
        </p>

        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="mt-9 flex flex-wrap items-center gap-2"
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
                className={`rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent ${
                  selected
                    ? 'theme-btn-primary'
                    : 'border border-theme-border bg-theme-card text-theme-secondary hover:border-theme-accent hover:text-theme-heading'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </PageHero>

      <section className="bg-theme-bg py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project, idx) => (
              <RevealBlock key={project.id} delay={idx * 0.04}>
                <article className="surface-card-interactive flex h-full flex-col overflow-hidden rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setInspectProject(project)}
                    aria-label={`Inspect ${project.title}`}
                    className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-theme-accent"
                  >
                    <ProjectVisual variant={project.visualVariant} title={project.title} />
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-7">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-theme-secondary">
                        <span className="font-mono tabular-nums text-theme-accent-text">
                          {project.index}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{project.categoryLabel}</span>
                      </div>

                      <h2 className="mt-3 font-display text-xl font-semibold text-theme-heading">
                        {project.title}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-theme-secondary">
                        {project.description}
                      </p>

                      <p className="mt-5 text-xs text-theme-secondary">
                        {project.technologies.join(' · ')}
                      </p>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-theme-border pt-5">
                      <button
                        type="button"
                        onClick={() => setInspectProject(project)}
                        className="theme-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors"
                      >
                        <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View Details</span>
                      </button>

                      {project.liveDemoUrl ? (
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="theme-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors"
                        >
                          <span>Live Demo</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : project.githubUrl ? (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="theme-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>GitHub</span>
                        </a>
                      ) : null}
                    </div>
                  </div>
                </article>
              </RevealBlock>
            ))}
          </div>

          <RevealBlock className="surface-card mt-14 flex flex-col gap-5 rounded-2xl p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
            <div>
              <h2 className="font-display text-xl font-bold text-theme-heading sm:text-2xl">
                Planning your own website?
              </h2>
              <p className="mt-1.5 text-sm text-theme-secondary">
                Share your requirements and we will prepare a clear plan and quotation.
              </p>
            </div>
            <Link
              to="/contact"
              className="theme-btn-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold whitespace-nowrap transition-colors"
            >
              <span>Start a Project</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </RevealBlock>
        </div>
      </section>

      <CaseStudyModal
        projects={resolvedProjects}
        activeProject={inspectProject}
        onSelectProject={setInspectProject}
        onClose={() => setInspectProject(null)}
        savedIds={new Set()}
        onToggleSave={async () => {}}
        savingId={null}
        bookmarkFeedback=""
      />
    </PageTransition>
  );
}
