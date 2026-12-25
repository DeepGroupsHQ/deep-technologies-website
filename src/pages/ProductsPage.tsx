import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Layers, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageTransition, RevealBlock } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { PRODUCTS, type ProductItem } from '../data/siteData';
import { usePageSEO } from '../hooks/usePageSEO';

export function ProductsPage() {
  usePageSEO({
    title: 'Our Products',
    description:
      'Explore DEEP TECHNOLOGIES internal product initiatives with clear development status labels: Launched, In Development, or Prototype.',
  });

  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <PageTransition>
      <PageHero seed={4408}>
          <p className="text-xs font-medium tracking-[0.16em] text-[#21C5E8]">Our Products</p>
          <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-white">
            Product initiatives built with care.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#C8D2DF]/82 sm:text-lg">
            Alongside client services, DEEP TECHNOLOGIES shares internal product initiatives with
            clear, accurate development status—explicitly identifying whether each product is
            launched, in development, or a prototype.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-5 text-xs text-[#C8D2DF]/78">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
              Launched
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#21C5E8]" aria-hidden="true" />
              In Development
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#C8D2DF]/60" aria-hidden="true" />
              Prototype
            </span>
          </div>
      </PageHero>

      <section className="bg-[#020817] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-10">
          {PRODUCTS.length === 0 ? (
            <RevealBlock>
              <div className="surface-card rounded-2xl p-8 sm:p-12 text-center max-w-3xl mx-auto">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#168BFF]/30 bg-[#168BFF]/10 text-[#21C5E8]">
                  <Layers className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-5 font-display text-2xl font-bold text-white sm:text-3xl">
                  No products listed at this time
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#C8D2DF]/78 sm:text-base">
                  We currently focus on custom client websites, web applications, AI workflows, and
                  business automation. Future internal product releases will be published here once
                  officially announced.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3.5">
                  <Link
                    to="/services"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#168BFF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
                  >
                    <span>Explore Our Services</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex items-center justify-center rounded-lg border border-[#C8D2DF]/22 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#21C5E8]/60 hover:bg-white/[0.04]"
                  >
                    Start a Project
                  </Link>
                </div>
              </div>
            </RevealBlock>
          ) : (
            PRODUCTS.map((product) => (
              <RevealBlock key={product.id}>
                <article className="surface-card rounded-2xl p-8 sm:p-10">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#C8D2DF]/75">
                    <span>{product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#21C5E8]">{product.status}</span>
                  </div>

                  <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white">
                    {product.name}
                  </h2>
                  <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#C8D2DF]/88">
                    {product.description}
                  </p>

                  <div className="mt-6 border-t border-[#C8D2DF]/12 pt-5">
                    <ul className="space-y-2 text-sm text-[#C8D2DF]/84">
                      {product.plannedFocusAreas.map((area) => (
                        <li key={area} className="flex items-start gap-2.5">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#21C5E8]"
                            aria-hidden="true"
                          />
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-5 rounded-xl border border-[#C8D2DF]/14 bg-[#030a18] p-4 text-xs leading-relaxed text-[#C8D2DF]/78">
                      <strong className="font-semibold text-white">Status Notice: </strong>
                      {product.honestNote}
                    </p>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#168BFF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#21C5E8] hover:text-[#010611]"
                    >
                      <span>Learn More</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              </RevealBlock>
            ))
          )}
        </div>
      </section>

      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#010611]/85 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            onClick={() => setSelectedProduct(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-xl rounded-2xl border border-[#C8D2DF]/20 bg-[#061024] p-7 sm:p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#C8D2DF]/70">
                    {selectedProduct.category} ·{' '}
                    <span className="text-[#21C5E8]">{selectedProduct.status}</span>
                  </p>
                  <h3
                    id="product-modal-title"
                    className="mt-2 font-display text-2xl font-bold text-white"
                  >
                    {selectedProduct.name}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close product details"
                  onClick={() => setSelectedProduct(null)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#C8D2DF]/18 text-[#C8D2DF] transition-colors hover:border-white/40 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-[#C8D2DF]/86">
                {selectedProduct.extendedOverview}
              </p>
              <div className="mt-5 rounded-xl border border-[#C8D2DF]/14 bg-[#030a18] p-4">
                <p className="text-xs font-semibold text-white">Development Status Notice</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#C8D2DF]/78">
                  {selectedProduct.honestNote}
                </p>
              </div>
              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="rounded-lg border border-[#C8D2DF]/22 px-4 py-2 text-sm font-medium text-[#C8D2DF] hover:text-white"
                >
                  Close
                </button>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#168BFF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#21C5E8] hover:text-[#010611]"
                >
                  <span>Enquire</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
