import React, { useState, useEffect } from 'react';
import { CompanyInfo, HeroSlideItem } from '../../types';
import { Check, LayoutTemplate, Plus, Trash2, Images, ArrowUp, ArrowDown } from 'lucide-react';
import { DEFAULT_HERO_SLIDES } from '../HeroSection';
import { CloudinaryImageField } from './CloudinaryImageField';

interface HomeHeroTabProps {
  company: CompanyInfo;
  onUpdateCompany: (company: CompanyInfo) => void;
  onNotify?: (msg: string) => void;
}

export const HomeHeroTab: React.FC<HomeHeroTabProps> = ({
  company,
  onUpdateCompany,
  onNotify,
}) => {
  const [form, setForm] = useState<CompanyInfo>(() => ({ ...company }));

  const [heroSlides, setHeroSlides] = useState<HeroSlideItem[]>(() => {
    return company.heroSlides && company.heroSlides.length > 0
      ? company.heroSlides
      : DEFAULT_HERO_SLIDES;
  });

  const [valueProps, setValueProps] = useState(() => {
    const list =
      company.heroValueProps && company.heroValueProps.length > 0
        ? company.heroValueProps
        : [
            { title: '100% Halal Resmi', subtitle: 'Bahan Baku Terjamin' },
            { title: 'Higienis & Sanitasi', subtitle: 'Standar Jasaboga' },
            { title: 'Cek Ongkir Otomatis', subtitle: '7 Opsi Kurir' },
          ];
    return list;
  });

  const [saved, setSaved] = useState(false);

  // Sinkronkan form apabila data dari database/cloud diperbarui
  useEffect(() => {
    setForm({ ...company });
    if (company.heroSlides && company.heroSlides.length > 0) {
      setHeroSlides(company.heroSlides);
    }
    if (company.heroValueProps && company.heroValueProps.length > 0) {
      setValueProps(company.heroValueProps);
    }
  }, [company]);

  const handleSaveData = () => {
    const updatedCompany: CompanyInfo = {
      ...company,
      ...form,
      heroSlides,
      heroValueProps: valueProps,
    };
    onUpdateCompany(updatedCompany);
    try {
      localStorage.setItem('asasora_company', JSON.stringify(updatedCompany));
    } catch (e) {}
    setSaved(true);
    if (onNotify) {
      onNotify('Konten Beranda & Banner Carousel Hero berhasil disimpan ke database!');
    }
    setTimeout(() => setSaved(false), 3500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSaveData();
  };

  const handleSlideChange = (
    index: number,
    field: keyof HeroSlideItem,
    value: string
  ) => {
    setHeroSlides((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleAddSlide = () => {
    if (heroSlides.length >= 6) return;
    const nextNum = heroSlides.length + 1;
    const fallback = DEFAULT_HERO_SLIDES[(nextNum - 1) % DEFAULT_HERO_SLIDES.length];
    setHeroSlides((prev) => [
      ...prev,
      {
        id: `asasora-hero-slide-${Date.now()}`,
        badge: 'PROMO ASASORA FOOD',
        headline: `Banner Promo Utama #${nextNum}`,
        subheadline: 'Tuliskan deskripsi singkat promo atau layanan unggulan Asasora Food di sini.',
        ctaLabel: 'Lihat Katalog Menu',
        ctaHref: '#katalog',
        image: fallback.image,
        imageAlt: `Banner Asasora Food #${nextNum}`,
      },
    ]);
  };

  const handleDeleteSlide = (index: number) => {
    if (heroSlides.length <= 1) return;
    setHeroSlides((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMoveSlide = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= heroSlides.length) return;
    setHeroSlides((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handlePropChange = (
    index: number,
    field: 'title' | 'subtitle',
    value: string
  ) => {
    const updated = [...valueProps];
    updated[index] = { ...updated[index], [field]: value };
    setValueProps(updated);
  };

  const handleAddProp = () => {
    if (valueProps.length >= 6) return;
    setValueProps([...valueProps, { title: 'Keunggulan Baru', subtitle: 'Kategori' }]);
  };

  const handleDeleteProp = (index: number) => {
    if (valueProps.length <= 1) return;
    setValueProps(valueProps.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
        <div>
          <h4 className="font-extrabold text-[#2E6F40] text-base flex items-center gap-2">
            <LayoutTemplate className="w-5 h-5 text-[#F3C623]" />
            <span>Edit Konten Beranda &amp; Banner Carousel (Home / Hero)</span>
          </h4>
          <p className="text-xs text-gray-500 mt-0.5">
            Kelola slide banner carousel utama, teks slogan, badge, deskripsi beranda, serta pilar keunggulan nilai.
          </p>
        </div>

        {saved && (
          <div className="flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1.5 rounded-xl border border-emerald-300">
            <Check className="w-4 h-4" />
            <span>Beranda Berhasil Diperbarui!</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* HERO CAROUSEL SLIDES EDITOR */}
        <div className="bg-orange-50/40 p-4 sm:p-5 rounded-2xl border border-orange-200/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-extrabold text-xs text-[#0F5132] uppercase tracking-wider flex items-center gap-1.5">
                <Images className="w-4 h-4 text-[#F97316]" />
                <span>Slide Banner Carousel Hero ({heroSlides.length} Slide Aktif)</span>
              </div>
              <p className="text-[11px] text-gray-600 mt-0.5">
                Foto, badge kuning, judul, sub-judul, dan tombol CTA setiap slide tersimpan di database &amp; langsung tampil di beranda.
              </p>
            </div>
            {heroSlides.length < 6 && (
              <button
                type="button"
                onClick={handleAddSlide}
                className="text-[11px] font-bold text-[#0F5132] bg-white border border-green-300 hover:bg-green-50 px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Slide</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            {heroSlides.map((slide, idx) => (
              <div
                key={slide.id}
                className="bg-white p-4 rounded-xl border-2 border-gray-200 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                  <span className="text-xs font-black text-[#0F5132] uppercase tracking-wide">
                    Slide #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveSlide(idx, -1)}
                      className="btn-icon-only p-1.5 rounded-lg text-gray-500 hover:text-[#0F5132] hover:bg-gray-100 disabled:opacity-35 cursor-pointer"
                      title="Pindah ke atas"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === heroSlides.length - 1}
                      onClick={() => handleMoveSlide(idx, 1)}
                      className="btn-icon-only p-1.5 rounded-lg text-gray-500 hover:text-[#0F5132] hover:bg-gray-100 disabled:opacity-35 cursor-pointer"
                      title="Pindah ke bawah"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    {heroSlides.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSlide(idx)}
                        className="btn-icon-only p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Hapus Slide"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Banner Image Upload / URL Field */}
                <CloudinaryImageField
                  label={`Foto Banner Slide #${idx + 1} (Rasio 16:9)`}
                  value={slide.image}
                  onChange={(url) => handleSlideChange(idx, 'image', url)}
                  aspectRatio="wide"
                  description="Unggah foto banner berkualitas tinggi atau tempel URL gambar langsung."
                  onNotify={onNotify}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-black text-gray-900 mb-1 text-xs">
                      Badge Kuning Emas
                    </label>
                    <input
                      type="text"
                      value={slide.badge}
                      onChange={(e) => handleSlideChange(idx, 'badge', e.target.value)}
                      placeholder="READY-TO-EAT • SIAP SANTAP 3 MENIT"
                      className="w-full p-2.5 bg-white rounded-xl border-2 border-gray-300 text-gray-950 font-bold text-xs focus:border-[#2E6F40] focus:ring-2 focus:ring-emerald-500/20 outline-none"
                      style={{ color: '#030712', backgroundColor: '#FFFFFF' }}
                    />
                  </div>

                  <div>
                    <label className="block font-black text-gray-900 mb-1 text-xs">
                      Teks Tombol CTA Oranye
                    </label>
                    <input
                      type="text"
                      value={slide.ctaLabel}
                      onChange={(e) => handleSlideChange(idx, 'ctaLabel', e.target.value)}
                      placeholder="Contoh: Order Ready-to-Eat"
                      className="w-full p-2.5 bg-white rounded-xl border-2 border-gray-300 text-gray-950 font-bold text-xs focus:border-[#2E6F40] focus:ring-2 focus:ring-emerald-500/20 outline-none"
                      style={{ color: '#030712', backgroundColor: '#FFFFFF' }}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-black text-gray-900 mb-1 text-xs">
                      Judul Utama (Headline)
                    </label>
                    <input
                      type="text"
                      value={slide.headline}
                      onChange={(e) => handleSlideChange(idx, 'headline', e.target.value)}
                      placeholder="Contoh: Makan Enak & Praktis Tanpa Ribet Masak"
                      className="w-full p-2.5 bg-white rounded-xl border-2 border-gray-300 text-gray-950 font-black text-sm focus:border-[#2E6F40] focus:ring-2 focus:ring-emerald-500/20 outline-none"
                      style={{ color: '#030712', backgroundColor: '#FFFFFF' }}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-black text-gray-900 mb-1 text-xs">
                      Sub-headline (Deskripsi Singkat)
                    </label>
                    <textarea
                      rows={2}
                      value={slide.subheadline}
                      onChange={(e) => handleSlideChange(idx, 'subheadline', e.target.value)}
                      placeholder="Tuliskan penjelasan singkat banner..."
                      className="w-full p-2.5 bg-white rounded-xl border-2 border-gray-300 text-gray-950 font-semibold text-xs focus:border-[#2E6F40] focus:ring-2 focus:ring-emerald-500/20 outline-none leading-relaxed"
                      style={{ color: '#030712', backgroundColor: '#FFFFFF' }}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-black text-gray-900 mb-1 text-xs">
                      Tujuan Link Tombol CTA (Default: #katalog)
                    </label>
                    <input
                      type="text"
                      value={slide.ctaHref}
                      onChange={(e) => handleSlideChange(idx, 'ctaHref', e.target.value)}
                      placeholder="#katalog atau #order atau #contact"
                      className="w-full p-2.5 bg-white rounded-xl border-2 border-gray-300 text-gray-950 font-mono text-xs focus:border-[#2E6F40] focus:ring-2 focus:ring-emerald-500/20 outline-none"
                      style={{ color: '#030712', backgroundColor: '#FFFFFF' }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Badges & Tagline */}
        <div className="bg-green-50/50 p-4 rounded-2xl border border-green-200 space-y-4">
          <div className="font-extrabold text-xs text-[#2E6F40] uppercase tracking-wider">
            Identitas Brand, Badge &amp; Slogan Beranda
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-black text-gray-900 mb-1.5 text-xs">
                Judul Utama Beranda (Depan)
              </label>
              <input
                type="text"
                value={form.heroTitlePrefix || ''}
                onChange={(e) =>
                  setForm({ ...form, heroTitlePrefix: e.target.value })
                }
                placeholder="Contoh: PT. ASASORA"
                className="w-full p-3 bg-white rounded-xl border-2 border-gray-300 font-black text-gray-950 text-sm focus:border-[#2E6F40] focus:ring-4 focus:ring-emerald-500/20 outline-none shadow-2xs"
                style={{ color: '#030712', backgroundColor: '#FFFFFF' }}
              />
            </div>

            <div>
              <label className="block font-black text-gray-900 mb-1.5 text-xs">
                Teks Highlight Emas (Opsional)
              </label>
              <input
                type="text"
                value={form.heroTitleHighlight || ''}
                onChange={(e) =>
                  setForm({ ...form, heroTitleHighlight: e.target.value })
                }
                placeholder="Contoh: BIO HEALTHORA (kosongkan jika tidak perlu)"
                className="w-full p-3 bg-white rounded-xl border-2 border-gray-300 font-black text-gray-950 text-sm focus:border-[#2E6F40] focus:ring-4 focus:ring-emerald-500/20 outline-none shadow-2xs"
                style={{ color: '#030712', backgroundColor: '#FFFFFF' }}
              />
            </div>

            <div>
              <label className="block font-black text-gray-800 mb-1.5 text-xs">
                Teks Badge Sorotan (Badge Kuning Emas)
              </label>
              <input
                type="text"
                value={form.badgeText}
                onChange={(e) =>
                  setForm({ ...form, badgeText: e.target.value })
                }
                placeholder="Contoh: Food & Catering Partner"
                className="w-full p-3 bg-white rounded-xl border-2 border-gray-300 text-gray-950 font-bold text-sm focus:ring-4 focus:ring-emerald-500/20 focus:border-[#2E6F40] outline-none transition placeholder:text-gray-400 shadow-2xs"
                style={{ color: '#030712', backgroundColor: '#FFFFFF' }}
              />
            </div>

            <div>
              <label className="block font-black text-gray-800 mb-1.5 text-xs">
                Teks Badge Halal (Badge Hijau)
              </label>
              <input
                type="text"
                value={form.halalBadgeText}
                onChange={(e) =>
                  setForm({ ...form, halalBadgeText: e.target.value })
                }
                placeholder="Contoh: Sertifikat Halal Resmi BPJPH"
                className="w-full p-3 bg-white rounded-xl border-2 border-gray-300 text-gray-950 font-bold text-sm focus:ring-4 focus:ring-emerald-500/20 focus:border-[#2E6F40] outline-none transition placeholder:text-gray-400 shadow-2xs"
                style={{ color: '#030712', backgroundColor: '#FFFFFF' }}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-black text-gray-800 mb-1.5 text-xs">
                Slogan / Tagline Resmi
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) =>
                  setForm({ ...form, tagline: e.target.value })
                }
                placeholder="Contoh: 'TRADISI RASA INOVASI SELERA'"
                className="w-full p-3 bg-white rounded-xl border-2 border-gray-300 text-gray-950 font-bold text-sm focus:ring-4 focus:ring-emerald-500/20 focus:border-[#2E6F40] outline-none transition placeholder:text-gray-400 shadow-2xs"
                style={{ color: '#030712', backgroundColor: '#FFFFFF' }}
              />
            </div>
          </div>
        </div>

        {/* Home Description */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border-2 border-gray-300 space-y-2 shadow-2xs">
          <label className="block font-black text-xs text-gray-900 uppercase tracking-wider">
            Deskripsi Pengantar Beranda
          </label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            placeholder="Tuliskan deskripsi lengkap pengantar PT. Asasora..."
            className="w-full text-sm font-semibold p-3.5 bg-white rounded-xl border-2 border-gray-300 text-gray-950 focus:border-[#2E6F40] focus:ring-4 focus:ring-emerald-500/20 outline-none leading-relaxed transition shadow-2xs placeholder:text-gray-400"
            style={{ color: '#030712', backgroundColor: '#FFFFFF' }}
          />
        </div>

        {/* Value Props Grid Editor */}
        <div className="bg-yellow-50/40 p-4 rounded-2xl border border-yellow-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <div className="font-extrabold text-xs text-yellow-900 uppercase tracking-wider">
              Kartu Pilar Keunggulan Nilai (Value Props)
            </div>
            {valueProps.length < 6 && (
              <button
                type="button"
                onClick={handleAddProp}
                className="text-[11px] font-bold text-[#2E6F40] bg-white border border-green-300 hover:bg-green-50 px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Kartu</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {valueProps.map((prop, idx) => (
              <div
                key={idx}
                className="bg-white p-3 rounded-xl border border-yellow-200 shadow-2xs space-y-2 relative"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold text-yellow-800 uppercase">
                    Pilar #{idx + 1}
                  </span>
                  {valueProps.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteProp(idx)}
                      className="btn-icon-only text-gray-400 hover:text-red-600 transition p-1 cursor-pointer"
                      title="Hapus Pilar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="space-y-1.5 text-xs">
                  <div>
                    <label className="block text-[10px] text-gray-600 font-bold mb-1">
                      Label Subtitle (Kecil)
                    </label>
                    <input
                      type="text"
                      value={prop.subtitle}
                      onChange={(e) =>
                        handlePropChange(idx, 'subtitle', e.target.value)
                      }
                      className="w-full p-2 bg-white rounded-lg border-2 border-gray-300 text-xs font-bold text-gray-950 focus:border-[#2E6F40] focus:ring-2 focus:ring-emerald-500/20 outline-none shadow-2xs"
                      style={{ color: '#030712', backgroundColor: '#FFFFFF' }}
                      placeholder="Contoh: Bahan Baku"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-600 font-bold mb-1">
                      Judul Utama (Tebal)
                    </label>
                    <input
                      type="text"
                      value={prop.title}
                      onChange={(e) =>
                        handlePropChange(idx, 'title', e.target.value)
                      }
                      className="w-full p-2 bg-white rounded-lg border-2 border-gray-300 text-xs font-black text-gray-950 focus:border-[#2E6F40] focus:ring-2 focus:ring-emerald-500/20 outline-none shadow-2xs"
                      style={{ color: '#030712', backgroundColor: '#FFFFFF' }}
                      placeholder="Contoh: 100% Halal Resmi"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div className="text-xs text-gray-500 font-medium">
            {saved ? (
              <span className="text-emerald-700 font-bold flex items-center gap-1">
                <Check className="w-4 h-4 text-emerald-600" /> Perubahan tersimpan ke database &amp; Beranda!
              </span>
            ) : (
              <span>Pastikan data sudah benar sebelum menyimpan.</span>
            )}
          </div>
          <button
            type="submit"
            onClick={(e) => {
              e.preventDefault();
              handleSaveData();
            }}
            className="flex items-center gap-2 bg-[#2E6F40] hover:bg-green-800 text-white text-xs font-bold px-7 py-3 rounded-xl shadow-md hover:shadow-lg transition cursor-pointer active:scale-95"
          >
            <Check className="w-4 h-4 text-[#F3C623]" />
            <span>Simpan Perubahan Beranda</span>
          </button>
        </div>
      </form>
    </div>
  );
};
