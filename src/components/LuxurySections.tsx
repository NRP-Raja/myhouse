import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Expand,
  Layers,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*                               Shared Data                                  */
/* -------------------------------------------------------------------------- */

interface SpaceRender {
  id: string;
  category: 'Exterior' | 'Living' | 'Culinary' | 'Suite' | 'Rooftop';
  nepaliTitle: string;
  title: string;
  floor: string;
  area: string;
  image: string;
  summary: string;
  highlights: string[];
}

const SPACES_DATA: SpaceRender[] = [
  {
    id: 'exterior',
    category: 'Exterior',
    nepaliTitle: 'Bahi Darshan',
    title: 'Twilight Facade & Courtyard',
    floor: 'G+2 Elevation',
    area: '4,280 sq. ft. Total',
    image: '/renders/01_exterior.jpg',
    summary:
      'Cantilevered floor plates float above a hand-laid natural stone plinth and carved timber entry portico. Warm 3000K soffit lighting washes across Dachi Apa brick piers, vertical teak louvers, and the Dhunge-Dhara-inspired courtyard fountain.',
    highlights: [
      'Stacked natural stone compound wall & plinth',
      'Frameless cantilevered glass balconies',
      'Carved wooden double entry door',
      'Stepping-stone garden & tiered fountain basin',
    ],
  },
  {
    id: 'living',
    category: 'Living',
    nepaliTitle: 'Baithak',
    title: 'Double-Aspect Living Lounge',
    floor: 'Tala 1 · Ground Floor',
    area: '640 sq. ft.',
    image: '/renders/02_livingroom.jpg',
    summary:
      'An expansive gathering lounge anchored by a full-height exposed Dachi Apa red brick wall and wide garden glazing. Warm ochre modular seating, a hand-patterned yellow rug, and a slatted walnut console balance contemporary calm with Nepali warmth.',
    highlights: [
      'Exposed kiln-fired Dachi Apa brick wall',
      'Floor-to-ceiling low-iron garden glazing',
      'Slatted teak & walnut media console',
      'Wide-plank warm oak flooring',
    ],
  },
  {
    id: 'kitchen',
    category: 'Culinary',
    nepaliTitle: 'Bhansa',
    title: 'Monolithic Culinary Island',
    floor: 'Tala 1 · Ground Floor',
    area: '380 sq. ft.',
    image: '/renders/03_kitchen.jpg',
    summary:
      'A sculptural stone-topped breakfast island grounds the open kitchen, paired with carved turned-wood bar stools and a brushed brass gooseneck faucet. Tactile cream tiles meet exposed brick framing views of the mature courtyard tree.',
    highlights: [
      'Stone-topped monolithic preparation island',
      'Brushed brass architectural faucet',
      'Hand-turned solid wood counter stools',
      'Floating light-oak display shelving',
    ],
  },
  {
    id: 'bedroom',
    category: 'Suite',
    nepaliTitle: 'Sutne Kotha',
    title: 'Primary Sanctuary Suite',
    floor: 'Tala 2 · First Floor',
    area: '460 sq. ft.',
    image: '/renders/04_bedroom.jpg',
    summary:
      'Serene and deeply textured, the primary suite juxtaposes an unplastered Dachi Apa brick headboard wall against soft lime-wash plaster, oatmeal upholstery, and crisp ivory linens. Sliding glass doors open directly onto the cantilevered balcony.',
    highlights: [
      'Full-width exposed Dachi Apa feature wall',
      'Symmetrical solid-oak bedside tables',
      'Direct sliding-glass balcony terrace access',
      'Warm ambient evening lighting scheme',
    ],
  },
  {
    id: 'rooftop',
    category: 'Rooftop',
    nepaliTitle: 'Chhat',
    title: 'Skyline Pavilion & Terrace',
    floor: 'Tala 3 · Rooftop',
    area: '1,340 sq. ft.',
    image: '/renders/05_rooftop.jpg',
    summary:
      'Designed for Kathmandu golden hours and evening gatherings, the Chhat crowns the residence with a slatted timber pergola, ornate warm pendant lanterns, low teak lounge seating, and a sloped-roof brick pavilion overlooking the valley ridge.',
    highlights: [
      'Architectural slatted teak pergola canopy',
      'Ornate warm-glow hanging terrace lanterns',
      'Sloped terracotta-roof brick pavilion room',
      'Large-format dark basalt terrace pavers',
    ],
  },
];

const FILTER_TABS: Array<'All' | SpaceRender['category']> = [
  'All',
  'Exterior',
  'Living',
  'Culinary',
  'Suite',
  'Rooftop',
];

interface FloorPlan {
  id: 'tala1' | 'tala2' | 'tala3';
  label: string;
  nepaliName: string;
  title: string;
  elevation: string;
  area: string;
  image: string;
  description: string;
  spaces: Array<{ name: string; dimensions: string; note: string }>;
}

const FLOOR_PLANS: FloorPlan[] = [
  {
    id: 'tala1',
    label: 'Tala 1',
    nepaliName: 'Ground Floor',
    title: 'Arrival, Courtyard & Social Core',
    elevation: '+0.60 m Plinth',
    area: '1,520 sq. ft.',
    image: '/renders/02_livingroom.jpg',
    description:
      'Raised on a dry-stacked natural stone plinth above the basalt driveway, Tala 1 seamlessly unites the carved entry portico, open Baithak living lounge, monolithic Bhansa island, and stepping-stone fountain garden.',
    spaces: [
      {
        name: 'Baithak Living Lounge',
        dimensions: '26 ft × 24 ft',
        note: 'Floor-to-ceiling glazing & Dachi Apa wall',
      },
      {
        name: 'Bhansa Culinary Island',
        dimensions: '19 ft × 20 ft',
        note: 'Stone island, brass fixtures, garden window',
      },
      {
        name: 'Portico & Varyang Atrium',
        dimensions: '14 ft × 12 ft',
        note: 'Carved timber double door & glazed stair',
      },
      {
        name: 'Guest Suite & Powder Room',
        dimensions: '16 ft × 14 ft',
        note: 'Quiet eastern wing with courtyard outlook',
      },
    ],
  },
  {
    id: 'tala2',
    label: 'Tala 2',
    nepaliName: 'First Floor',
    title: 'Private Suites & Cantilevered Balconies',
    elevation: '+4.10 m Level',
    area: '1,420 sq. ft.',
    image: '/renders/04_bedroom.jpg',
    description:
      'Quietly elevated above the valley canopy, the first floor houses three tranquil bedrooms wrapped in deep cantilevered balconies with frameless tempered glass balustrades and natural stone planter boxes.',
    spaces: [
      {
        name: 'Primary Sanctuary Suite',
        dimensions: '23 ft × 20 ft',
        note: 'Exposed brick headboard wall & terrace door',
      },
      {
        name: 'South & West Family Suites',
        dimensions: '16 ft × 15 ft ea.',
        note: 'Shared frameless glass wraparound balcony',
      },
      {
        name: 'Family Study & Reading Nook',
        dimensions: '14 ft × 12 ft',
        note: 'Filtered daylight via vertical teak louvers',
      },
      {
        name: 'Upper Varyang Landing',
        dimensions: '12 ft × 10 ft',
        note: 'Double-height glazing toward valley hills',
      },
    ],
  },
  {
    id: 'tala3',
    label: 'Tala 3 Chhat',
    nepaliName: 'Rooftop Terrace',
    title: 'Skyline Pavilion, Pergola & Open Deck',
    elevation: '+7.60 m Level',
    area: '1,340 sq. ft.',
    image: '/renders/05_rooftop.jpg',
    description:
      'An expansive private sanctuary in the sky. A brick-clad pavilion with a sloped terracotta-style roof anchors the terrace alongside a full-span slatted teak pergola illuminated by hand-selected pendant lanterns.',
    spaces: [
      {
        name: 'Brick & Timber Pavilion Room',
        dimensions: '18 ft × 16 ft',
        note: 'Meditation room, tea lounge, or studio',
      },
      {
        name: 'Pergola Lounge Deck',
        dimensions: '24 ft × 18 ft',
        note: 'Low teak seating & warm pendant lanterns',
      },
      {
        name: 'Open Stargazing Promenade',
        dimensions: '28 ft × 14 ft',
        note: 'Large-format dark basalt floor tiles',
      },
      {
        name: 'Terracotta Planter Border',
        dimensions: 'Perimeter',
        note: 'Native valley herbs & dusk uplift lighting',
      },
    ],
  },
];

interface MaterialSwatch {
  id: string;
  name: string;
  nepaliTerm: string;
  origin: string;
  swatchStyle: React.CSSProperties;
  accentHex: string;
  finish: string;
  description: string;
}

const MATERIALS_DATA: MaterialSwatch[] = [
  {
    id: 'dachi-apa',
    name: 'Dachi Apa Brick',
    nepaliTerm: 'Kiln-Fired Clay',
    origin: 'Bhaktapur Artisans',
    swatchStyle: {
      background:
        'linear-gradient(135deg, #8B2F1D 0%, #A6432B 38%, #6D2315 72%, #8B2F1D 100%)',
    },
    accentHex: '#8B2F1D',
    finish: 'Hand-dressed matte face',
    description:
      'Traditional Newari wedge-profile red brick laid in crisp recessed mortar lines, anchoring both exterior piers and warm interior feature walls.',
  },
  {
    id: 'teak-timber',
    name: 'Teak Timber',
    nepaliTerm: 'Saj & Burma Teak',
    origin: 'FSC Seasoned Hardwood',
    swatchStyle: {
      background:
        'repeating-linear-gradient(90deg, #6E472B 0px, #6E472B 6px, #855736 6px, #855736 12px, #5C3A22 12px, #5C3A22 16px)',
    },
    accentHex: '#855736',
    finish: 'UV-oiled natural grain',
    description:
      'Crafted into vertical privacy louvers, carved entry doors, slatted rooftop pergola rafters, and bespoke lounge furniture that mellows gracefully in mountain sunlight.',
  },
  {
    id: 'natural-stone',
    name: 'Natural Stone',
    nepaliTerm: 'Dhunga Plinth',
    origin: 'Kathmandu Valley Quarries',
    swatchStyle: {
      background:
        'linear-gradient(160deg, #524C46 0%, #3E3934 35%, #655D54 62%, #2F2B27 100%)',
    },
    accentHex: '#655D54',
    finish: 'Split-face dry-stacked',
    description:
      'Grounding stacked stone clads the plinth, portico entrance, planter boxes, and perimeter compound wall, paired with dark basalt paving across the driveway and Chhat.',
  },
  {
    id: 'tempered-glass',
    name: 'Tempered Glass',
    nepaliTerm: 'Low-Iron Glazing',
    origin: 'Double-Glazed Thermal Spec',
    swatchStyle: {
      background:
        'linear-gradient(135deg, rgba(164,195,210,0.45) 0%, rgba(212,175,55,0.18) 50%, rgba(30,38,44,0.82) 100%)',
    },
    accentHex: '#A4C3D2',
    finish: 'Frameless architectural clear',
    description:
      'Full-height acoustic glazing and frameless cantilevered balcony balustrades dissolve the boundary between warm 3000K interiors and Kathmandu Valley dusk skies.',
  },
];

/* -------------------------------------------------------------------------- */
/*                               1. HeroSection                               */
/* -------------------------------------------------------------------------- */

export const HeroSection: React.FC = () => {
  const scrollTo = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="overview"
      className="relative min-h-screen w-full overflow-hidden bg-[#0b0a09] flex items-end"
    >
      {/* Full-bleed background with subtle slow zoom */}
      <motion.div
        initial={{ scale: 1.08, opacity: 0.72 }}
        animate={{ scale: 1.01, opacity: 1 }}
        transition={{ duration: 14, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0"
      >
        <img
          src="/renders/01_exterior.jpg"
          alt="The Himalayan Modern — Twilight G+2 Residence in Kathmandu Valley"
          className="w-full h-full object-cover object-center"
        />
      </motion.div>

      {/* Atmospheric obsidian gradients for luxury contrast */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(11,10,9,0.58) 0%, rgba(11,10,9,0.18) 38%, rgba(11,10,9,0.72) 76%, rgba(11,10,9,0.98) 100%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 20% 80%, rgba(139,47,29,0.20) 0%, transparent 48%)',
        }}
      />

      {/* Editorial Hero Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-36 pb-16 sm:pb-20">
        <div className="max-w-3xl">
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="inline-flex items-center gap-3 mb-6"
          >
            <span className="w-10 h-px bg-[#D4AF37]" />
            <span className="font-['Inter',system-ui,sans-serif] text-[11px] sm:text-xs tracking-[0.3em] uppercase text-[#D4AF37]">
              Private Residence · Kathmandu Valley
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="font-['Cormorant_Garamond',Georgia,serif] text-5xl sm:text-6xl lg:text-[5.25rem] font-medium leading-[1.03] tracking-[0.01em] text-[#F6F2E9]"
          >
            Where Himalayan Craft Meets Quiet Modernity
          </motion.h1>

          {/* Lead Paragraph */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.4 }}
            className="mt-6 max-w-2xl font-['Inter',system-ui,sans-serif] text-sm sm:text-base leading-relaxed text-[#F6F2E9]/78 font-light"
          >
            A bespoke three-storey (G+2) Nepali residence composed in kiln-fired
            Dachi Apa red brick, seasoned teak timber, stacked natural stone, and
            frameless cantilevered glass — culminating in a private Chhat rooftop
            pavilion.
          </motion.p>

          {/* Key Spec Pills */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.52 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            {[
              { icon: Layers, label: 'G+2 · 3 Storeys + Chhat' },
              { icon: Maximize2, label: '4,280 sq. ft. Residence' },
              { icon: Building2, label: 'Dachi Apa & Teak' },
              { icon: Compass, label: 'Kathmandu Valley' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#D4AF37]/25 text-[#F6F2E9]/90 font-['Inter',system-ui,sans-serif] text-[11px] tracking-[0.14em] uppercase"
                style={{
                  backgroundColor: 'rgba(16, 15, 14, 0.72)',
                  backdropFilter: 'blur(12px)',
                }}
              >
                <Icon className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{label}</span>
              </div>
            ))}
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.64 }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={() => scrollTo('#model')}
              className="group inline-flex items-center gap-3 px-7 py-3.5 bg-[#D4AF37] hover:bg-[#e1bf4d] text-[#0b0a09] font-['Inter',system-ui,sans-serif] text-xs font-semibold tracking-[0.18em] uppercase transition-all duration-300 shadow-[0_0_28px_rgba(212,175,55,0.28)]"
            >
              <span>Explore Interactive 3D</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => scrollTo('#spaces')}
              className="inline-flex items-center gap-3 px-7 py-3.5 border border-[#F6F2E9]/30 hover:border-[#D4AF37] text-[#F6F2E9] hover:text-[#D4AF37] font-['Inter',system-ui,sans-serif] text-xs tracking-[0.18em] uppercase transition-all duration-300"
              style={{
                backgroundColor: 'rgba(16, 15, 14, 0.55)',
                backdropFilter: 'blur(12px)',
              }}
            >
              <span>View 5 PBR Renders</span>
            </button>
          </motion.div>
        </div>

        {/* Bottom Scroll Hint */}
        <motion.button
          type="button"
          onClick={() => scrollTo('#model')}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0, duration: 0.8 }}
          className="hidden md:flex absolute right-10 bottom-16 flex-col items-center gap-3 text-[#F6F2E9]/60 hover:text-[#D4AF37] transition-colors cursor-pointer"
          aria-label="Scroll to 3D Model"
        >
          <span className="font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.3em] uppercase [writing-mode:vertical-rl]">
            Scroll
          </span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ArrowDown className="w-4 h-4 text-[#D4AF37]" />
          </motion.div>
        </motion.button>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*                              2. SpacesGallery                              */
/* -------------------------------------------------------------------------- */

export const SpacesGallery: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<'All' | SpaceRender['category']>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredSpaces =
    activeFilter === 'All'
      ? SPACES_DATA
      : SPACES_DATA.filter((space) => space.category === activeFilter);

  const openLightbox = (spaceId: string) => {
    const idx = SPACES_DATA.findIndex((s) => s.id === spaceId);
    if (idx >= 0) setLightboxIndex(idx);
  };

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + SPACES_DATA.length) % SPACES_DATA.length
    );
  }, []);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % SPACES_DATA.length
    );
  }, []);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  const currentLightboxItem = lightboxIndex !== null ? SPACES_DATA[lightboxIndex] : null;

  return (
    <section id="spaces" className="relative py-24 sm:py-32 bg-[#0b0a09] overflow-hidden">
      {/* Subtle decorative glow */}
      <div
        className="absolute top-0 right-0 w-[520px] h-[520px] pointer-events-none opacity-25"
        style={{
          background:
            'radial-gradient(circle, rgba(212,175,55,0.16) 0%, transparent 65%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-white/10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-px bg-[#D4AF37]" />
              <span className="font-['Inter',system-ui,sans-serif] text-[11px] tracking-[0.28em] uppercase text-[#D4AF37]">
                Signature Spaces · Approved PBR Renders
              </span>
            </div>
            <h2 className="font-['Cormorant_Garamond',Georgia,serif] text-4xl sm:text-5xl lg:text-6xl font-medium text-[#F6F2E9] leading-[1.06]">
              Curated Living Environments
            </h2>
          </div>
          <p className="max-w-md font-['Inter',system-ui,sans-serif] text-sm text-[#F6F2E9]/70 leading-relaxed">
            Every perspective is rendered in physically-based lighting to celebrate
            hand-dressed brick, warm timber grain, and natural valley dusk tones.
            Select any frame to inspect in fullscreen.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="mt-10 flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveFilter(tab)}
                className={`relative px-5 py-2.5 font-['Inter',system-ui,sans-serif] text-[11px] tracking-[0.2em] uppercase transition-all duration-300 border ${
                  isActive
                    ? 'border-[#D4AF37] text-[#0b0a09] bg-[#D4AF37] font-semibold'
                    : 'border-white/10 text-[#F6F2E9]/70 hover:text-[#F6F2E9] hover:border-[#D4AF37]/40 bg-[#100f0e]/60'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Gallery Grid */}
        <motion.div layout className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredSpaces.map((space, idx) => {
              const isHeroCard = activeFilter === 'All' && idx === 0;
              return (
                <motion.article
                  key={space.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={`group relative flex flex-col border border-white/10 hover:border-[#D4AF37]/45 transition-colors duration-500 overflow-hidden ${
                    isHeroCard ? 'md:col-span-2 lg:col-span-2' : ''
                  }`}
                  style={{ backgroundColor: 'rgba(16, 15, 14, 0.72)' }}
                >
                  {/* Image trigger */}
                  <button
                    type="button"
                    onClick={() => openLightbox(space.id)}
                    className={`relative w-full overflow-hidden text-left cursor-pointer ${
                      isHeroCard ? 'aspect-[16/9]' : 'aspect-[16/10]'
                    }`}
                    aria-label={`Inspect ${space.title} in fullscreen`}
                  >
                    <img
                      src={space.image}
                      alt={`${space.title} — ${space.nepaliTitle}`}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09]/85 via-transparent to-[#0b0a09]/25 opacity-85 group-hover:opacity-70 transition-opacity duration-500" />

                    {/* Top badges */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                      <span className="px-3 py-1 bg-[#0b0a09]/75 backdrop-blur-md border border-[#D4AF37]/30 font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.22em] uppercase text-[#D4AF37]">
                        {space.category}
                      </span>
                      <span className="inline-flex items-center justify-center w-9 h-9 bg-[#0b0a09]/75 backdrop-blur-md border border-white/15 text-[#F6F2E9] group-hover:border-[#D4AF37] group-hover:text-[#D4AF37] transition-colors">
                        <Expand className="w-4 h-4" />
                      </span>
                    </div>

                    {/* Floor overlay bottom-left */}
                    <div className="absolute bottom-4 left-4 flex items-center gap-2 text-[#F6F2E9]/85 font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.2em] uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#8B2F1D]" />
                      <span>{space.floor}</span>
                    </div>
                  </button>

                  {/* Copy body */}
                  <div className="p-6 sm:p-7 flex flex-col flex-1">
                    <div className="flex items-baseline justify-between gap-4">
                      <div>
                        <span className="font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.26em] uppercase text-[#D4AF37]/90">
                          {space.nepaliTitle}
                        </span>
                        <h3 className="mt-1 font-['Cormorant_Garamond',Georgia,serif] text-2xl sm:text-3xl font-medium text-[#F6F2E9] leading-tight">
                          {space.title}
                        </h3>
                      </div>
                      <span className="shrink-0 font-['Inter',system-ui,sans-serif] text-[11px] text-[#F6F2E9]/55 tracking-wide">
                        {space.area}
                      </span>
                    </div>

                    <p className="mt-3 font-['Inter',system-ui,sans-serif] text-xs sm:text-sm text-[#F6F2E9]/70 leading-relaxed flex-1">
                      {space.summary}
                    </p>

                    <div className="mt-5 pt-4 border-t border-white/8 flex flex-wrap gap-x-4 gap-y-2">
                      {space.highlights.slice(0, 2).map((item) => (
                        <span
                          key={item}
                          className="inline-flex items-center gap-1.5 font-['Inter',system-ui,sans-serif] text-[11px] text-[#F6F2E9]/60"
                        >
                          <Sparkles className="w-3 h-3 text-[#D4AF37]/80" />
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {currentLightboxItem && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] bg-[#0b0a09]/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-8"
            onClick={closeLightbox}
            role="dialog"
            aria-modal="true"
            aria-label={`${currentLightboxItem.title} fullscreen view`}
          >
            {/* Top bar */}
            <div
              className="flex items-center justify-between gap-4 max-w-7xl w-full mx-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-4">
                <span className="font-['Inter',system-ui,sans-serif] text-xs tracking-[0.22em] text-[#D4AF37] uppercase">
                  0{lightboxIndex + 1} / 0{SPACES_DATA.length}
                </span>
                <span className="hidden sm:inline text-white/20">|</span>
                <span className="hidden sm:inline font-['Cormorant_Garamond',Georgia,serif] text-xl text-[#F6F2E9]">
                  {currentLightboxItem.title}
                </span>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                className="inline-flex items-center gap-2 px-4 py-2 border border-white/20 hover:border-[#D4AF37] text-[#F6F2E9] hover:text-[#D4AF37] font-['Inter',system-ui,sans-serif] text-[11px] tracking-[0.2em] uppercase transition-colors"
                aria-label="Close lightbox"
              >
                <span>Close</span>
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Main image container */}
            <div
              className="relative flex-1 flex items-center justify-center my-4 max-w-7xl w-full mx-auto min-h-0"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={showPrev}
                className="absolute left-2 sm:left-4 z-10 inline-flex items-center justify-center w-11 h-11 bg-[#100f0e]/80 border border-white/20 hover:border-[#D4AF37] text-[#F6F2E9] hover:text-[#D4AF37] transition-colors"
                aria-label="Previous render"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <motion.img
                key={currentLightboxItem.id}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.3 }}
                src={currentLightboxItem.image}
                alt={currentLightboxItem.title}
                className="max-h-[68vh] w-auto max-w-full object-contain border border-[#D4AF37]/20 shadow-[0_24px_80px_rgba(0,0,0,0.8)]"
              />

              <button
                type="button"
                onClick={showNext}
                className="absolute right-2 sm:right-4 z-10 inline-flex items-center justify-center w-11 h-11 bg-[#100f0e]/80 border border-white/20 hover:border-[#D4AF37] text-[#F6F2E9] hover:text-[#D4AF37] transition-colors"
                aria-label="Next render"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Caption strip */}
            <div
              className="max-w-5xl w-full mx-auto border border-white/10 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
              style={{ backgroundColor: 'rgba(16, 15, 14, 0.85)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="max-w-2xl">
                <div className="flex items-center gap-3 text-[10px] tracking-[0.25em] uppercase font-['Inter',system-ui,sans-serif] text-[#D4AF37]">
                  <span>{currentLightboxItem.nepaliTitle}</span>
                  <span>·</span>
                  <span>{currentLightboxItem.floor}</span>
                  <span>·</span>
                  <span>{currentLightboxItem.area}</span>
                </div>
                <p className="mt-2 font-['Inter',system-ui,sans-serif] text-xs sm:text-sm text-[#F6F2E9]/78 leading-relaxed">
                  {currentLightboxItem.summary}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 shrink-0">
                {currentLightboxItem.highlights.map((h) => (
                  <div
                    key={h}
                    className="flex items-center gap-2 font-['Inter',system-ui,sans-serif] text-[11px] text-[#F6F2E9]/70"
                  >
                    <span className="w-1 h-1 rounded-full bg-[#D4AF37] shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*                            3. ArchitectureSpecs                            */
/* -------------------------------------------------------------------------- */

export const ArchitectureSpecs: React.FC = () => {
  const [activeFloorId, setActiveFloorId] = useState<FloorPlan['id']>('tala1');
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>('dachi-apa');

  const activeFloor = FLOOR_PLANS.find((f) => f.id === activeFloorId) ?? FLOOR_PLANS[0];
  const selectedMaterial =
    MATERIALS_DATA.find((m) => m.id === selectedMaterialId) ?? MATERIALS_DATA[0];

  return (
    <section
      id="architecture"
      className="relative py-24 sm:py-32 bg-[#0e0c0b] border-t border-white/8 overflow-hidden"
    >
      {/* Subtle architectural line grid background */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #D4AF37 1px, transparent 1px), linear-gradient(to bottom, #D4AF37 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Heading */}
        <div className="max-w-3xl">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-8 h-px bg-[#D4AF37]" />
            <span className="font-['Inter',system-ui,sans-serif] text-[11px] tracking-[0.28em] uppercase text-[#D4AF37]">
              Architecture & Materiality
            </span>
          </div>
          <h2 className="font-['Cormorant_Garamond',Georgia,serif] text-4xl sm:text-5xl lg:text-6xl font-medium text-[#F6F2E9] leading-[1.06]">
            Three Levels of Considered Proportion
          </h2>
          <p className="mt-5 font-['Inter',system-ui,sans-serif] text-sm sm:text-base text-[#F6F2E9]/70 leading-relaxed max-w-2xl">
            Engineered for passive solar warmth, seismic resilience, and effortless
            indoor–outdoor living across every storey of the Kathmandu Valley site.
          </p>
        </div>

        {/* 3-Floor Interactive Tabs */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-3">
          {FLOOR_PLANS.map((floor) => {
            const isActive = floor.id === activeFloorId;
            return (
              <button
                key={floor.id}
                type="button"
                onClick={() => setActiveFloorId(floor.id)}
                className={`relative p-5 text-left border transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'border-[#D4AF37] bg-[#161311]'
                    : 'border-white/10 hover:border-[#D4AF37]/40 bg-[#100f0e]/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-['Inter',system-ui,sans-serif] text-[11px] tracking-[0.25em] uppercase ${
                      isActive ? 'text-[#D4AF37]' : 'text-[#F6F2E9]/55'
                    }`}
                  >
                    {floor.label}
                  </span>
                  <span className="font-['Inter',system-ui,sans-serif] text-[11px] text-[#F6F2E9]/50">
                    {floor.area}
                  </span>
                </div>
                <div className="mt-2 font-['Cormorant_Garamond',Georgia,serif] text-2xl text-[#F6F2E9] font-medium">
                  {floor.nepaliName}
                </div>
                <div className="mt-1 font-['Inter',system-ui,sans-serif] text-xs text-[#F6F2E9]/55">
                  {floor.elevation}
                </div>
                {isActive && (
                  <motion.div
                    layoutId="floor-tab-underline"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#D4AF37]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Floor Detail Panel */}
        <div
          className="mt-6 border border-white/10 overflow-hidden"
          style={{ backgroundColor: 'rgba(16, 15, 14, 0.78)' }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFloor.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12"
            >
              {/* Render Preview */}
              <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-full overflow-hidden">
                <img
                  src={activeFloor.image}
                  alt={activeFloor.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09]/85 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <span className="inline-flex items-center gap-2 px-3 py-1 bg-[#8B2F1D]/90 text-[#F6F2E9] font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.22em] uppercase">
                    <Sun className="w-3 h-3" />
                    {activeFloor.elevation}
                  </span>
                </div>
              </div>

              {/* Specifications List */}
              <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <h3 className="font-['Cormorant_Garamond',Georgia,serif] text-3xl sm:text-4xl font-medium text-[#F6F2E9]">
                      {activeFloor.title}
                    </h3>
                    <span className="font-['Inter',system-ui,sans-serif] text-xs tracking-[0.2em] uppercase text-[#D4AF37]">
                      {activeFloor.area}
                    </span>
                  </div>
                  <p className="mt-4 font-['Inter',system-ui,sans-serif] text-sm text-[#F6F2E9]/72 leading-relaxed">
                    {activeFloor.description}
                  </p>

                  {/* Room Schedule */}
                  <div className="mt-8 divide-y divide-white/8 border-t border-b border-white/8">
                    {activeFloor.spaces.map((room) => (
                      <div
                        key={room.name}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-['Cormorant_Garamond',Georgia,serif] text-xl text-[#F6F2E9]">
                            {room.name}
                          </div>
                          <div className="font-['Inter',system-ui,sans-serif] text-xs text-[#F6F2E9]/55">
                            {room.note}
                          </div>
                        </div>
                        <span className="font-['Inter',system-ui,sans-serif] text-[11px] tracking-[0.16em] uppercase text-[#D4AF37]/90 shrink-0">
                          {room.dimensions}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Material Palette Swatches */}
        <div className="mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-['Inter',system-ui,sans-serif] text-[11px] tracking-[0.28em] uppercase text-[#D4AF37]">
                Material Palette
              </span>
              <h3 className="mt-2 font-['Cormorant_Garamond',Georgia,serif] text-3xl sm:text-4xl text-[#F6F2E9]">
                Tactile Provenance
              </h3>
            </div>
            <p className="font-['Inter',system-ui,sans-serif] text-xs text-[#F6F2E9]/55 tracking-wide">
              Select a material swatch to inspect craft notes &amp; finish specification.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MATERIALS_DATA.map((mat) => {
              const isSelected = mat.id === selectedMaterialId;
              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => setSelectedMaterialId(mat.id)}
                  className={`group text-left p-4 border transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? 'border-[#D4AF37] bg-[#161311]'
                      : 'border-white/10 hover:border-[#D4AF37]/40 bg-[#100f0e]/70'
                  }`}
                >
                  <div
                    className="h-24 w-full border border-white/10 mb-4 relative overflow-hidden"
                    style={mat.swatchStyle}
                  >
                    <div className="absolute inset-0 bg-gradient-to-tr from-black/35 via-transparent to-white/15" />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-['Cormorant_Garamond',Georgia,serif] text-2xl text-[#F6F2E9]">
                      {mat.name}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full transition-transform ${
                        isSelected ? 'scale-125' : 'opacity-60'
                      }`}
                      style={{ backgroundColor: mat.accentHex }}
                    />
                  </div>
                  <div className="mt-1 font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.22em] uppercase text-[#D4AF37]/85">
                    {mat.nepaliTerm}
                  </div>
                  <div className="mt-2 font-['Inter',system-ui,sans-serif] text-[11px] text-[#F6F2E9]/55">
                    {mat.origin}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Material Detail Banner */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedMaterial.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="mt-4 p-6 border border-[#D4AF37]/25 flex flex-col md:flex-row md:items-center justify-between gap-6"
              style={{ backgroundColor: 'rgba(16, 15, 14, 0.8)' }}
            >
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-3 text-[11px] tracking-[0.22em] uppercase font-['Inter',system-ui,sans-serif]">
                  <span className="text-[#D4AF37]">{selectedMaterial.name}</span>
                  <span className="text-white/20">·</span>
                  <span className="text-[#F6F2E9]/65">
                    Finish: {selectedMaterial.finish}
                  </span>
                </div>
                <p className="mt-2 font-['Inter',system-ui,sans-serif] text-sm text-[#F6F2E9]/78 leading-relaxed">
                  {selectedMaterial.description}
                </p>
              </div>
              <div className="shrink-0 flex items-center gap-3 px-4 py-2.5 border border-white/10 font-['Inter',system-ui,sans-serif] text-[11px] tracking-[0.18em] uppercase text-[#F6F2E9]/75">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: selectedMaterial.accentHex }}
                />
                <span>{selectedMaterial.origin}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*                              4. InquiryFooter                              */
/* -------------------------------------------------------------------------- */

interface InquiryFormState {
  fullName: string;
  email: string;
  phone: string;
  preferredDate: string;
  tourType: 'Private On-Site Viewing' | 'Live 3D Walkthrough' | 'Architect Briefing';
  notes: string;
}

const INITIAL_FORM: InquiryFormState = {
  fullName: '',
  email: '',
  phone: '',
  preferredDate: '',
  tourType: 'Private On-Site Viewing',
  notes: '',
};

export const InquiryFooter: React.FC = () => {
  const [form, setForm] = useState<InquiryFormState>(INITIAL_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim()) {
      setErrorMsg('Please provide your full name and email address to reserve a viewing.');
      return;
    }
    setErrorMsg('');
    setSubmitted(true);
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setSubmitted(false);
    setErrorMsg('');
  };

  const scrollTo = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div id="inquire" className="bg-[#0b0a09] border-t border-white/10">
      {/* Private Viewing & Architect Inquiry Section */}
      <section className="relative py-24 sm:py-32 overflow-hidden">
        <div
          className="absolute bottom-0 left-0 w-[520px] h-[520px] pointer-events-none opacity-25"
          style={{
            background:
              'radial-gradient(circle, rgba(139,47,29,0.22) 0%, transparent 65%)',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Editorial Left Column */}
            <div className="lg:col-span-5">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-8 h-px bg-[#D4AF37]" />
                <span className="font-['Inter',system-ui,sans-serif] text-[11px] tracking-[0.28em] uppercase text-[#D4AF37]">
                  Private Appointments
                </span>
              </div>
              <h2 className="font-['Cormorant_Garamond',Georgia,serif] text-4xl sm:text-5xl font-medium text-[#F6F2E9] leading-[1.08]">
                Experience The Himalayan Modern in Person
              </h2>
              <p className="mt-6 font-['Inter',system-ui,sans-serif] text-sm text-[#F6F2E9]/72 leading-relaxed">
                Arrange a confidential on-site twilight viewing, a guided live 3D
                architectural walkthrough, or request the full floor-plan dossier
                and material specification sheet directly from our studio.
              </p>

              <div className="mt-10 space-y-5 border-t border-white/10 pt-8">
                <div className="flex items-start gap-4">
                  <MapPin className="w-4 h-4 text-[#D4AF37] mt-1 shrink-0" />
                  <div>
                    <div className="font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.24em] uppercase text-[#D4AF37]">
                      Location
                    </div>
                    <div className="mt-1 font-['Inter',system-ui,sans-serif] text-sm text-[#F6F2E9]/82">
                      Bhaisepati Heights, Lalitpur · Kathmandu Valley, Nepal
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Phone className="w-4 h-4 text-[#D4AF37] mt-1 shrink-0" />
                  <div>
                    <div className="font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.24em] uppercase text-[#D4AF37]">
                      Concierge Desk
                    </div>
                    <div className="mt-1 font-['Inter',system-ui,sans-serif] text-sm text-[#F6F2E9]/82">
                      +977 1 555 0194 · Daily 09:00 – 19:00 NPT
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Mail className="w-4 h-4 text-[#D4AF37] mt-1 shrink-0" />
                  <div>
                    <div className="font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.24em] uppercase text-[#D4AF37]">
                      Studio Inquiries
                    </div>
                    <div className="mt-1 font-['Inter',system-ui,sans-serif] text-sm text-[#F6F2E9]/82">
                      private@himalayanmodern.np
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Right Column */}
            <div className="lg:col-span-7">
              <div
                className="border border-[#D4AF37]/25 p-7 sm:p-10 shadow-[0_24px_80px_rgba(0,0,0,0.5)]"
                style={{
                  backgroundColor: 'rgba(16, 15, 14, 0.78)',
                  backdropFilter: 'blur(16px)',
                }}
              >
                <AnimatePresence mode="wait">
                  {submitted ? (
                    <motion.div
                      key="confirmation"
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="py-10 text-center flex flex-col items-center"
                    >
                      <div className="w-16 h-16 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/10 flex items-center justify-center mb-6">
                        <CheckCircle2 className="w-8 h-8 text-[#D4AF37]" />
                      </div>
                      <span className="font-['Inter',system-ui,sans-serif] text-[11px] tracking-[0.28em] uppercase text-[#D4AF37]">
                        Request Received
                      </span>
                      <h3 className="mt-3 font-['Cormorant_Garamond',Georgia,serif] text-3xl sm:text-4xl text-[#F6F2E9]">
                        Thank you, {form.fullName}
                      </h3>
                      <p className="mt-4 max-w-md font-['Inter',system-ui,sans-serif] text-sm text-[#F6F2E9]/72 leading-relaxed">
                        Your inquiry for a{' '}
                        <span className="text-[#F6F2E9]">{form.tourType}</span> has been
                        registered. Our architectural concierge will reach out to{' '}
                        <span className="text-[#D4AF37]">{form.email}</span> within one
                        business day to confirm your private slot.
                      </p>
                      {form.preferredDate && (
                        <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 border border-white/10 font-['Inter',system-ui,sans-serif] text-xs text-[#F6F2E9]/75">
                          <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>Preferred Date: {form.preferredDate}</span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={handleReset}
                        className="mt-8 px-6 py-3 border border-[#D4AF37]/40 hover:border-[#D4AF37] text-[#D4AF37] font-['Inter',system-ui,sans-serif] text-xs tracking-[0.2em] uppercase transition-colors"
                      >
                        Submit Another Inquiry
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onSubmit={handleSubmit}
                      className="space-y-6"
                      noValidate
                    >
                      <div className="flex items-center justify-between border-b border-white/10 pb-4">
                        <h3 className="font-['Cormorant_Garamond',Georgia,serif] text-2xl sm:text-3xl text-[#F6F2E9]">
                          Reserve a Private Viewing
                        </h3>
                        <span className="hidden sm:inline font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.24em] uppercase text-[#F6F2E9]/50">
                          By Appointment Only
                        </span>
                      </div>

                      {/* Tour format selector */}
                      <div>
                        <label className="block font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.24em] uppercase text-[#D4AF37] mb-3">
                          Consultation Format
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {(
                            [
                              'Private On-Site Viewing',
                              'Live 3D Walkthrough',
                              'Architect Briefing',
                            ] as const
                          ).map((option) => {
                            const active = form.tourType === option;
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => setForm((f) => ({ ...f, tourType: option }))}
                                className={`px-3 py-2.5 text-[11px] font-['Inter',system-ui,sans-serif] tracking-wide border transition-all cursor-pointer ${
                                  active
                                    ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F6F2E9]'
                                    : 'border-white/10 text-[#F6F2E9]/60 hover:border-white/25 hover:text-[#F6F2E9]'
                                }`}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label
                            htmlFor="inquiry-name"
                            className="block font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.22em] uppercase text-[#F6F2E9]/65 mb-2"
                          >
                            Full Name *
                          </label>
                          <input
                            id="inquiry-name"
                            type="text"
                            required
                            value={form.fullName}
                            onChange={(e) =>
                              setForm((f) => ({ ...f, fullName: e.target.value }))
                            }
                            placeholder="Aarav Shrestha"
                            className="w-full px-4 py-3 bg-[#0b0a09]/80 border border-white/15 focus:border-[#D4AF37] focus:outline-none text-sm text-[#F6F2E9] placeholder:text-[#F6F2E9]/30 transition-colors"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="inquiry-email"
                            className="block font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.22em] uppercase text-[#F6F2E9]/65 mb-2"
                          >
                            Email Address *
                          </label>
                          <input
                            id="inquiry-email"
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) =>
                              setForm((f) => ({ ...f, email: e.target.value }))
                            }
                            placeholder="aarav@domain.com"
                            className="w-full px-4 py-3 bg-[#0b0a09]/80 border border-white/15 focus:border-[#D4AF37] focus:outline-none text-sm text-[#F6F2E9] placeholder:text-[#F6F2E9]/30 transition-colors"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label
                            htmlFor="inquiry-phone"
                            className="block font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.22em] uppercase text-[#F6F2E9]/65 mb-2"
                          >
                            Phone / WhatsApp
                          </label>
                          <input
                            id="inquiry-phone"
                            type="tel"
                            value={form.phone}
                            onChange={(e) =>
                              setForm((f) => ({ ...f, phone: e.target.value }))
                            }
                            placeholder="+977 98XX XXX XXX"
                            className="w-full px-4 py-3 bg-[#0b0a09]/80 border border-white/15 focus:border-[#D4AF37] focus:outline-none text-sm text-[#F6F2E9] placeholder:text-[#F6F2E9]/30 transition-colors"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="inquiry-date"
                            className="block font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.22em] uppercase text-[#F6F2E9]/65 mb-2"
                          >
                            Preferred Date
                          </label>
                          <input
                            id="inquiry-date"
                            type="date"
                            value={form.preferredDate}
                            onChange={(e) =>
                              setForm((f) => ({ ...f, preferredDate: e.target.value }))
                            }
                            className="w-full px-4 py-3 bg-[#0b0a09]/80 border border-white/15 focus:border-[#D4AF37] focus:outline-none text-sm text-[#F6F2E9] transition-colors [color-scheme:dark]"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="inquiry-notes"
                          className="block font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.22em] uppercase text-[#F6F2E9]/65 mb-2"
                        >
                          Message or Architectural Notes
                        </label>
                        <textarea
                          id="inquiry-notes"
                          rows={3}
                          value={form.notes}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, notes: e.target.value }))
                          }
                          placeholder="Share preferred timing, floor-plan interests, or bespoke customization inquiries..."
                          className="w-full px-4 py-3 bg-[#0b0a09]/80 border border-white/15 focus:border-[#D4AF37] focus:outline-none text-sm text-[#F6F2E9] placeholder:text-[#F6F2E9]/30 transition-colors resize-none"
                        />
                      </div>

                      {errorMsg && (
                        <p className="font-['Inter',system-ui,sans-serif] text-xs text-[#e07a64]">
                          {errorMsg}
                        </p>
                      )}

                      <button
                        type="submit"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 bg-[#D4AF37] hover:bg-[#e1bf4d] text-[#0b0a09] font-['Inter',system-ui,sans-serif] text-xs font-semibold tracking-[0.2em] uppercase transition-all duration-300 shadow-[0_0_24px_rgba(212,175,55,0.22)] cursor-pointer"
                      >
                        <span>Request Private Appointment</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Luxury Footer */}
      <footer className="border-t border-white/10 bg-[#070605]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/8">
            <div className="md:col-span-5">
              <div className="font-['Cormorant_Garamond',Georgia,serif] text-2xl tracking-[0.2em] text-[#F6F2E9] uppercase">
                The Himalayan Modern
              </div>
              <p className="mt-3 max-w-sm font-['Inter',system-ui,sans-serif] text-xs text-[#F6F2E9]/55 leading-relaxed">
                A 3-storey (G+2) contemporary Nepali residence uniting Dachi Apa
                brick masonry, seasoned teak, natural valley stone, and quiet
                spatial luxury.
              </p>
            </div>

            <div className="md:col-span-3">
              <div className="font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.26em] uppercase text-[#D4AF37] mb-4">
                Navigation
              </div>
              <ul className="space-y-2.5">
                {[
                  { label: 'Overview', href: '#overview' },
                  { label: 'Interactive 3D Model', href: '#model' },
                  { label: 'Spaces Gallery', href: '#spaces' },
                  { label: 'Architecture & Materials', href: '#architecture' },
                  { label: 'Private Inquiry', href: '#inquire' },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollTo(item.href);
                      }}
                      className="font-['Inter',system-ui,sans-serif] text-xs text-[#F6F2E9]/65 hover:text-[#D4AF37] transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4">
              <div className="font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.26em] uppercase text-[#D4AF37] mb-4">
                Residence Summary
              </div>
              <ul className="space-y-2 font-['Inter',system-ui,sans-serif] text-xs text-[#F6F2E9]/60">
                <li>Elevation: G+2 with Chhat Rooftop Pavilion</li>
                <li>Total Built-Up Area: 4,280 sq. ft.</li>
                <li>Location: Bhaisepati Heights, Lalitpur, Nepal</li>
                <li>Primary Palette: Dachi Apa · Teak · Stone · Glass</li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-['Inter',system-ui,sans-serif] text-[11px] text-[#F6F2E9]/45 tracking-wide">
            <span>© {new Date().getFullYear()} The Himalayan Modern. All rights reserved.</span>
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8B2F1D]" />
              Kathmandu Valley Architectural Monograph
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                               Default Export                               */
/* -------------------------------------------------------------------------- */

const LuxurySections: React.FC = () => {
  return (
    <>
      <SpacesGallery />
      <ArchitectureSpecs />
      <InquiryFooter />
    </>
  );
};

export default LuxurySections;
