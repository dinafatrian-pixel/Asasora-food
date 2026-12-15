import React, { useEffect, useMemo, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ShieldCheck,
  FileCheck2,
  CheckCircle2,
} from 'lucide-react';
import { CompanyInfo, HeroSlideItem } from '../types';
import { useLanguage } from '../context/LanguageContext';
import heroReadyToEatImg from '../assets/images/hero_ready_to_eat_1797341741811.jpg';
import heroTumpengLiwetImg from '../assets/images/hero_tumpeng_liwet_1797344430454.jpg';
import heroBundlingFeastImg from '../assets/images/hero_bundling_feast_1797341744509.jpg';

interface HeroSectionProps {
  company: CompanyInfo;
  onOrderClick: () => void;
}

const DEFAULT_HALAL_LOGO =
  'https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Halal_Indonesia.svg/512px-Halal_Indonesia.svg.png';

export const DEFAULT_HERO_SLIDES: HeroSlideItem[] = [
  {
    id: 'asasora-hero-slide-1',
    badge: 'READY-TO-EAT • BEST SELLER',
    headline: 'Paru Sapi Goreng Balado Renyah & Gurih',
    subheadline:
      'Olahan paru sapi empuk dengan bumbu balado melimpah. Kemasan higienis siap santap kapan saja.',
    ctaLabel: 'Pesan Paru Balado',
    ctaHref: 'https://www.asasorafood.com/?product=prod-1788335918404#product-prod-1788335918404',
    image: heroReadyToEatImg,
    imageAlt: 'Paru Sapi Goreng Balado Renyah & Gurih Asasora Food',
  },
  {
    id: 'asasora-hero-slide-2',
    badge: 'CATERING ACARA & KANTOR',
    headline: 'Paket Nasi Kotak, Tumpeng & Liwetan Komplit',
    subheadline:
      'Solusi sajian lezat untuk acara kantor, syukuran, dan keluarga dengan pilihan menu Nusantara autentik.',
    ctaLabel: 'Lihat Paket Catering',
    ctaHref: 'https://www.asasorafood.com/?product=prod-nmk-1#product-prod-nmk-1',
    image: heroTumpengLiwetImg,
    imageAlt: 'Paket Nasi Kotak, Tumpeng dan Liwetan Komplit Asasora Food',
  },
  {
    id: 'asasora-hero-slide-3',
    badge: 'PROMO SPESIAL ORDER ONLINE',
    headline: 'Diskon & Paket Hemat Spesial Minggu Ini',
    subheadline:
      'Nikmati harga promo untuk pembelian paket bundling lauk siap saji dan pemesanan catering online.',
    ctaLabel: 'Klaim Promo Sekarang',
    ctaHref: '#katalog',
    image: heroBundlingFeastImg,
    imageAlt: 'Aneka hidangan Nusantara paket hemat spesial Asasora Food',
  },
];

export const HeroSection: React.FC<HeroSectionProps> = ({ company, onOrderClick }) => {
  const { t, lang } = useLanguage();
  const carouselContainerRef = useRef<HTMLDivElement | null>(null);
  const onOrderClickRef = useRef(onOrderClick);
  onOrderClickRef.current = onOrderClick;

  // Bangun daftar slide secara dinamis dari database (company.heroSlides) dengan fallback aman
  const slides: HeroSlideItem[] = useMemo(() => {
    if (company.heroSlides && company.heroSlides.length > 0) {
      return company.heroSlides.map((slide, idx) => {
        const fallback = DEFAULT_HERO_SLIDES[idx % DEFAULT_HERO_SLIDES.length];
        return {
          id: slide.id || `asasora-hero-slide-${idx + 1}`,
          badge: slide.badge?.trim() || fallback.badge,
          headline: slide.headline?.trim() || fallback.headline,
          subheadline: slide.subheadline?.trim() || fallback.subheadline,
          ctaLabel: slide.ctaLabel?.trim() || fallback.ctaLabel,
          ctaHref: slide.ctaHref?.trim() || fallback.ctaHref,
          image: slide.image?.trim() || fallback.image,
          imageAlt: slide.imageAlt?.trim() || slide.headline?.trim() || fallback.imageAlt,
        };
      });
    }
    return DEFAULT_HERO_SLIDES;
  }, [company.heroSlides]);

  const slidesSignature = slides.map((s) => `${s.id}:${s.ctaHref}`).join('|');

  const halalLogo = company.halalLogoUrl || DEFAULT_HALAL_LOGO;
  const halalAgencyClean =
    (company.halalAgency || 'SH-BPJPH')
      .replace(/SH-Kemenag/gi, 'SH-BPJPH')
      .replace(/Kemenag RI/gi, 'SH-BPJPH')
      .replace(/Kemenag/gi, 'BPJPH')
      .trim() || 'SH-BPJPH';

  const scrollToLegalitas = () => {
    const el = document.getElementById('legalitas');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const rootEl = carouselContainerRef.current;
    if (!rootEl) return;

    // Seluruh logika carousel dibungkus dalam IIFE agar terisolasi penuh dari script katalog lainnya
    const destroyCarousel = (function (container: HTMLElement) {
      const track = container.querySelector<HTMLElement>('#asasora-hero-track');
      const slideEls = Array.from(container.querySelectorAll<HTMLElement>('.asasora-hero-slide'));
      const dots = Array.from(container.querySelectorAll<HTMLButtonElement>('.asasora-hero-dot'));
      const prevBtn = container.querySelector<HTMLButtonElement>('#asasora-hero-prev');
      const nextBtn = container.querySelector<HTMLButtonElement>('#asasora-hero-next');
      const ctaLinks = Array.from(container.querySelectorAll<HTMLAnchorElement>('.asasora-hero-btn'));

      if (!track || slideEls.length === 0) {
        return function noop() {};
      }

      const totalSlides = slideEls.length;
      const AUTO_INTERVAL_MS = 5000;
      const SWIPE_THRESHOLD_PX = 40;

      let currentIndex = 0;
      let autoSlideTimer: number | null = null;
      let isHoverPaused = false;
      let touchStartX = 0;
      let touchStartY = 0;
      let touchDeltaX = 0;
      let isTrackingSwipe = false;

      function renderSlideState(targetIndex: number) {
        currentIndex = ((targetIndex % totalSlides) + totalSlides) % totalSlides;
        if (track) {
          track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;
        }

        slideEls.forEach((slide, idx) => {
          const isActive = idx === currentIndex;
          slide.classList.toggle('asasora-hero-slide-active', isActive);
          slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
        });

        dots.forEach((dot, idx) => {
          const isActive = idx === currentIndex;
          dot.classList.toggle('asasora-hero-dot-active', isActive);
          dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
      }

      function stopAutoSlide() {
        if (autoSlideTimer !== null) {
          window.clearInterval(autoSlideTimer);
          autoSlideTimer = null;
        }
      }

      function startAutoSlide() {
        stopAutoSlide();
        if (isHoverPaused || totalSlides <= 1) return;
        autoSlideTimer = window.setInterval(() => {
          renderSlideState(currentIndex + 1);
        }, AUTO_INTERVAL_MS);
      }

      function goToAndRestart(nextIdx: number) {
        renderSlideState(nextIdx);
        startAutoSlide();
      }

      const handlePrevClick = () => goToAndRestart(currentIndex - 1);
      const handleNextClick = () => goToAndRestart(currentIndex + 1);

      const handleMouseEnter = () => {
        isHoverPaused = true;
        stopAutoSlide();
      };

      const handleMouseLeave = () => {
        isHoverPaused = false;
        startAutoSlide();
      };

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goToAndRestart(currentIndex - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goToAndRestart(currentIndex + 1);
        }
      };

      const handleTouchStart = (e: TouchEvent) => {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchDeltaX = 0;
        isTrackingSwipe = true;
        stopAutoSlide();
      };

      const handleTouchMove = (e: TouchEvent) => {
        if (!isTrackingSwipe || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - touchStartX;
        const dy = e.touches[0].clientY - touchStartY;
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 12) {
          isTrackingSwipe = false;
          return;
        }
        touchDeltaX = dx;
      };

      const handleTouchEnd = () => {
        if (isTrackingSwipe && Math.abs(touchDeltaX) >= SWIPE_THRESHOLD_PX) {
          if (touchDeltaX < 0) {
            renderSlideState(currentIndex + 1);
          } else {
            renderSlideState(currentIndex - 1);
          }
        }
        isTrackingSwipe = false;
        touchDeltaX = 0;
        startAutoSlide();
      };

      const dotClickHandlers: Array<() => void> = dots.map((_, idx) => () => {
        goToAndRestart(idx);
      });

      const ctaClickHandlers: Array<(e: MouseEvent) => void> = ctaLinks.map((link) => (e: MouseEvent) => {
        const href = (link.getAttribute('href') || '').trim();
        if (href === '#order' || href === '#pemesanan-baru') {
          e.preventDefault();
          onOrderClickRef.current();
          return;
        }
        if (href.startsWith('#')) {
          const targetEl = document.getElementById(href.slice(1));
          if (targetEl) {
            e.preventDefault();
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          return;
        }
        // Tangani link produk asasorafood.com secara halus di halaman yang sama bila kartu produk tersedia
        try {
          const parsedUrl = new URL(href, window.location.origin);
          const hashId = parsedUrl.hash ? parsedUrl.hash.slice(1) : '';
          const productParam = parsedUrl.searchParams.get('product');
          if (hashId) {
            const targetEl = document.getElementById(hashId);
            if (targetEl) {
              e.preventDefault();
              try {
                const nextUrl = new URL(window.location.href);
                if (productParam) {
                  nextUrl.searchParams.set('product', productParam);
                }
                nextUrl.hash = hashId;
                window.history.pushState(null, '', nextUrl.toString());
                window.dispatchEvent(new HashChangeEvent('hashchange'));
              } catch {
                // Abaikan jika history API dibatasi sandbox
              }
              targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }
        } catch {
          // Biarkan browser menavigasi tautan eksternal secara normal
        }
      });

      prevBtn?.addEventListener('click', handlePrevClick);
      nextBtn?.addEventListener('click', handleNextClick);
      container.addEventListener('mouseenter', handleMouseEnter);
      container.addEventListener('mouseleave', handleMouseLeave);
      container.addEventListener('keydown', handleKeyDown);
      container.addEventListener('touchstart', handleTouchStart, { passive: true });
      container.addEventListener('touchmove', handleTouchMove, { passive: true });
      container.addEventListener('touchend', handleTouchEnd, { passive: true });

      dots.forEach((dot, idx) => {
        dot.addEventListener('click', dotClickHandlers[idx]);
      });
      ctaLinks.forEach((link, idx) => {
        link.addEventListener('click', ctaClickHandlers[idx]);
      });

      renderSlideState(0);
      startAutoSlide();

      return function cleanup() {
        stopAutoSlide();
        prevBtn?.removeEventListener('click', handlePrevClick);
        nextBtn?.removeEventListener('click', handleNextClick);
        container.removeEventListener('mouseenter', handleMouseEnter);
        container.removeEventListener('mouseleave', handleMouseLeave);
        container.removeEventListener('keydown', handleKeyDown);
        container.removeEventListener('touchstart', handleTouchStart);
        container.removeEventListener('touchmove', handleTouchMove);
        container.removeEventListener('touchend', handleTouchEnd);

        dots.forEach((dot, idx) => {
          dot.removeEventListener('click', dotClickHandlers[idx]);
        });
        ctaLinks.forEach((link, idx) => {
          link.removeEventListener('click', ctaClickHandlers[idx]);
        });
      };
    })(rootEl);

    return () => {
      destroyCarousel();
    };
  }, [slidesSignature]);

  const rawValueProps =
    company.heroValueProps && company.heroValueProps.length > 0
      ? company.heroValueProps
      : [
          {
            title: t('hero.vp1_title', '100% Halal Resmi'),
            subtitle: t('hero.vp1_desc', 'Bahan Baku Terjamin'),
          },
          {
            title: t('hero.vp2_title', 'Higienis & Sanitasi'),
            subtitle: t('hero.vp2_desc', 'Standar Jasaboga'),
          },
          {
            title: t('hero.vp3_title', 'Cek Ongkir Otomatis'),
            subtitle: t('hero.vp3_desc', '7 Opsi Kurir'),
          },
        ];

  return (
    <section
      id="home"
      aria-label="Banner Utama Asasora Food"
      className="asasora-hero-section"
    >
      {/* Dynamic 3-Slide Image Carousel (Managed via Admin Panel -> Edit Home / Hero) */}
      <div
        id="asasora-hero-carousel"
        ref={carouselContainerRef}
        className="asasora-hero-carousel asasora-hero-container"
        role="region"
        aria-roledescription="carousel"
        aria-label="Promo & Layanan Utama Asasora Food"
        tabIndex={0}
      >
        <div id="asasora-hero-track" className="asasora-hero-track">
          {slides.map((slide, index) => (
            <div
              key={slide.id}
              id={slide.id}
              className={`asasora-hero-slide${index === 0 ? ' asasora-hero-slide-active' : ''}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`Slide ${index + 1} dari ${slides.length}`}
              aria-hidden={index === 0 ? 'false' : 'true'}
            >
              <img
                src={slide.image}
                alt={slide.imageAlt || slide.headline}
                referrerPolicy="no-referrer"
                fetchPriority={index === 0 ? 'high' : 'auto'}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
                className="asasora-hero-bg"
                onError={(e) => {
                  const fallbackImg = DEFAULT_HERO_SLIDES[index % DEFAULT_HERO_SLIDES.length].image;
                  if ((e.target as HTMLImageElement).src !== fallbackImg) {
                    (e.target as HTMLImageElement).src = fallbackImg;
                  }
                }}
              />

              <div className="asasora-hero-overlay" aria-hidden="true" />

              <div className="asasora-hero-inner">
                <div className="asasora-hero-content">
                  <span className="asasora-hero-badge">{slide.badge}</span>

                  {index === 0 ? (
                    <h1 className="asasora-hero-title">{slide.headline}</h1>
                  ) : (
                    <h2 className="asasora-hero-title">{slide.headline}</h2>
                  )}

                  <p className="asasora-hero-subtitle">{slide.subheadline}</p>

                  <div className="asasora-hero-actions">
                    <a
                      href={slide.ctaHref || '#katalog'}
                      className="asasora-hero-btn"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight
                        className="w-4 h-4 asasora-hero-btn-icon"
                        strokeWidth={2.25}
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Left & Right Arrow Controls */}
        {slides.length > 1 && (
          <>
            <button
              id="asasora-hero-prev"
              type="button"
              className="asasora-hero-arrow asasora-hero-arrow-prev btn-icon-only"
              aria-label="Slide sebelumnya"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
            </button>

            <button
              id="asasora-hero-next"
              type="button"
              className="asasora-hero-arrow asasora-hero-arrow-next btn-icon-only"
              aria-label="Slide berikutnya"
            >
              <ChevronRight className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
            </button>

            {/* Bottom Indicator Dots */}
            <div
              id="asasora-hero-dots"
              className="asasora-hero-dots"
              role="tablist"
              aria-label="Pilih slide banner"
            >
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={index === 0 ? 'true' : 'false'}
                  aria-controls={slide.id}
                  aria-label={`Tampilkan slide ${index + 1}: ${slide.headline}`}
                  className={`asasora-hero-dot btn-icon-only${
                    index === 0 ? ' asasora-hero-dot-active' : ''
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Dynamic Brand Identity, Halal Certification & Value Props from Database (Admin Panel Editable) */}
      <div className="asasora-hero-meta-strip py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Dynamic Company & Halal Bar */}
          <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1.5 text-center lg:text-left max-w-2xl">
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F5132]">
                <span>
                  {lang === 'en'
                    ? 'Food & Catering Partner'
                    : company.badgeText || 'Food & Catering Partner'}
                </span>
                <span className="text-stone-300" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-stone-700">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0F5132]" strokeWidth={1.75} />
                  <span>
                    {lang === 'en'
                      ? t('hero.halal_badge', 'Official BPJPH Halal Certified')
                      : company.halalBadgeText || t('hero.halal_badge', 'Sertifikat Halal Resmi BPJPH')}
                  </span>
                </span>
              </div>

              <div className="flex flex-wrap items-baseline justify-center lg:justify-start gap-x-2 gap-y-0.5">
                <h2 className="text-lg sm:text-xl font-black text-[#0F5132] tracking-tight">
                  {company.heroTitlePrefix || 'PT. ASASORA'}
                  {company.heroTitleHighlight &&
                  company.heroTitleHighlight.toUpperCase() !== 'BIO HEALTHORA' ? (
                    <span className="text-stone-900"> {company.heroTitleHighlight}</span>
                  ) : null}
                </h2>
                <span className="text-xs sm:text-sm font-semibold text-stone-600">
                  {lang === 'en'
                    ? t('hero.tagline', '"BPJPH HALAL CERTIFIED PRODUCTS"')
                    : company.tagline}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed whitespace-pre-line">
                {lang === 'en'
                  ? t(
                      'hero.description',
                      'High-quality products produced from safe, hygienic, and authentic halal ingredients.'
                    )
                  : company.description}
              </p>
            </div>

            {/* Dynamic Halal Certificate Summary & Verify Action */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-stone-200 lg:pl-6 shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative p-2 bg-[#FAFBF9] rounded-xl border border-stone-200 shrink-0">
                  <img
                    src={halalLogo}
                    alt="Logo Sertifikat Halal Resmi"
                    width={48}
                    height={48}
                    decoding="async"
                    className="h-11 w-11 object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = DEFAULT_HALAL_LOGO;
                    }}
                  />
                  <span className="absolute -bottom-1 -right-1 bg-[#F3C623] text-stone-900 p-0.5 rounded border border-stone-200">
                    <CheckCircle2 className="w-3 h-3 text-stone-900" strokeWidth={2.2} />
                  </span>
                </div>
                <div className="text-left">
                  <div className="text-xs font-extrabold text-stone-900 leading-tight">
                    {lang === 'en' ? 'Halal Certified (SH-BPJPH)' : halalAgencyClean}
                  </div>
                  <div className="text-[11px] font-mono font-bold text-[#0F5132] tabular-nums mt-0.5">
                    No. {company.halalNumber || 'ID36110081134110926'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={scrollToLegalitas}
                className="btn-micro bg-[#F7F8F6] hover:bg-stone-100 text-[#0F5132] text-xs font-bold px-3.5 py-2.5 rounded-xl border border-stone-200 hover:border-[#0F5132]/40 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <FileCheck2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{t('hero.card_btn_verify', 'Verifikasi Legalitas')}</span>
              </button>
            </div>
          </div>

          {/* Dynamic Value Props Row (Managed via Admin Panel -> Edit Home / Hero) */}
          <div
            id="hero-value-props"
            className={`grid grid-cols-1 ${
              rawValueProps.length === 2
                ? 'sm:grid-cols-2'
                : rawValueProps.length >= 4
                ? 'sm:grid-cols-2 lg:grid-cols-4'
                : 'sm:grid-cols-3'
            } gap-4 sm:gap-5`}
          >
            {rawValueProps.map((prop, idx) => (
              <div
                key={idx}
                className="card-hover bg-white p-4 sm:p-5 rounded-xl border border-stone-200 hover:border-[#0F5132]/50"
              >
                <div className="text-xs text-stone-500 font-medium leading-snug">
                  {lang === 'en' ? t(`hero.vp${idx + 1}_desc`, prop.subtitle) : prop.subtitle}
                </div>
                <div className="text-sm sm:text-base font-bold text-[#0F5132] mt-1 tracking-tight">
                  {lang === 'en' ? t(`hero.vp${idx + 1}_title`, prop.title) : prop.title}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
