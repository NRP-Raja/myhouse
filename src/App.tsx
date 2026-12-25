import Navbar from './components/Navbar';
import Residence3DViewer from './components/Residence3DViewer';
import LuxurySections, { HeroSection } from './components/LuxurySections';

export default function App() {
  return (
    <div className="min-h-screen bg-[#0b0a09] text-[#F6F2E9] font-sans">
      <Navbar />

      <main>
        <HeroSection />

        <section
          id="model"
          aria-label="Interactive 3D Architectural Model"
          className="relative bg-[#0b0a09] py-20 sm:py-28 border-t border-[#D4AF37]/15"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-8 mb-10">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#D4AF37] mb-3">
                  Interactive Digital Twin
                </p>
                <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#F6F2E9] leading-[1.08]">
                  Explore the Residence in 3D
                </h2>
              </div>
              <p className="max-w-md text-sm text-[#C8C1B4] leading-relaxed">
                Orbit freely around the G+2 architectural massing. Switch between
                Golden Hour, Daylight, and Evening lighting, isolate each floor
                plate, or jump directly to curated camera vantage points.
              </p>
            </div>
          </div>

          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative rounded-2xl overflow-hidden border border-[#D4AF37]/25 shadow-[0_32px_90px_rgba(0,0,0,0.65)] bg-[#100f0e]">
              <Residence3DViewer />
            </div>
          </div>
        </section>

        <LuxurySections />
      </main>
    </div>
  );
}
