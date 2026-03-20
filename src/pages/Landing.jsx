import { motion, useMotionValue, useTransform, animate, useAnimation, useMotionValueEvent, AnimatePresence } from 'framer-motion';
import { useState, useRef, useEffect } from 'react';
import { Globe2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Earth3D from '../components/Earth3D';
import FeaturesSection from '../components/FeaturesSection';

// ---------------------------------------------------------
// Advanced Physics Timeline Slider (Drop-in Replacement)
// ---------------------------------------------------------
const timelineData = [
  { year: 1980, energy: 20, carbon: 335, climate: 4.2 },
  { year: 2000, energy: 35, carbon: 370, climate: 5.1 },
  { year: 2024, energy: 72, carbon: 410, climate: 6.8 },
  { year: 2047, energy: 90, carbon: 350, climate: 8.5 }
];

const getInterpolatedData = (currentYear) => {
  if (currentYear <= 1980) return timelineData[0];
  if (currentYear >= 2047) return timelineData[3];
  
  for (let i = 0; i < timelineData.length - 1; i++) {
    const start = timelineData[i];
    const end = timelineData[i + 1];
    if (currentYear >= start.year && currentYear <= end.year) {
      const progress = (currentYear - start.year) / (end.year - start.year);
      return {
        year: currentYear,
        energy: start.energy + (end.energy - start.energy) * progress,
        carbon: start.carbon + (end.carbon - start.carbon) * progress,
        climate: start.climate + (end.climate - start.climate) * progress,
      };
    }
  }
  return timelineData[2];
};

// ---------------------------------------------------------
// Premium Glassmorphism Year Dropdown
// ---------------------------------------------------------
const YearDropdown = ({ yearMotion }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  
  // To display the currently active/animating year smoothly in the button
  const [displayYear, setDisplayYear] = useState(2024);
  useMotionValueEvent(yearMotion, "change", (latest) => {
    setDisplayYear(Math.round(latest));
  });

  const years = Array.from({ length: 2047 - 1980 + 1 }, (_, i) => 1980 + i);

  // Close on outside click for intuitive UX
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative z-50 flex flex-col items-center" ref={dropdownRef}>
      {/* Sleek Trigger Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-4 px-6 py-2.5 rounded-full bg-black/50 border border-green-500/40 backdrop-blur-xl shadow-[0_0_15px_rgba(34,197,94,0.2)] transition-all duration-300 hover:border-green-400 hover:shadow-[0_0_25px_rgba(34,197,94,0.4)] group outline-none"
      >
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
        <span className="text-white font-bold tracking-widest text-lg font-['Outfit'] tabular-nums group-hover:text-green-300 transition-colors">
          {displayYear}
        </span>
        <svg className={`w-4 h-4 text-green-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Futuristic Menu with Framer Motion Exit/Enter Animations */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 10 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute top-10 mt-2 w-48 max-h-[250px] overflow-y-auto rounded-xl bg-black/80 backdrop-blur-2xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] py-2
                       [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-green-500/50 hover:[&::-webkit-scrollbar-thumb]:bg-green-400 [&::-webkit-scrollbar-track]:bg-transparent"
          >
            <div className="text-center text-[10px] text-green-500/80 font-bold uppercase tracking-[0.2em] py-2 border-b border-white/5 mb-1">
               Select Year
            </div>
            {years.map(yr => {
               const isActive = Math.round(yearMotion.get()) === yr;
               return (
                 <button
                   key={yr}
                   onClick={() => {
                      // Interpolate data smoothly traversing time instead of jumping instantly
                      animate(yearMotion, yr, { type: 'spring', stiffness: 60, damping: 20, mass: 1 });
                      setIsOpen(false);
                   }}
                   className={`w-full px-6 py-2.5 text-left text-sm font-bold tracking-widest font-['Outfit'] transition-all duration-200 outline-none
                               ${isActive ? 'text-green-400 bg-green-500/10 border-l-2 border-green-400 pl-[22px]' : 'text-slate-300 hover:bg-white/5 hover:text-white border-l-2 border-transparent hover:border-white/20'}`}
                 >
                   {yr}
                 </button>
               );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Landing = () => {
  const navigate = useNavigate();
  const yearMotion = useMotionValue(2024);
  const [currentData, setCurrentData] = useState(getInterpolatedData(2024));

  // Sync numerical state to trigger smooth React re-renders for the HUD numbers
  useEffect(() => {
    return yearMotion.on("change", (latest) => {
      setCurrentData(getInterpolatedData(latest));
    });
  }, [yearMotion]);

  return (
    <div style={{ background: '#010206' }}>
      {/* ───── HERO — DO NOT MODIFY ───── */}
      <div className="min-h-screen w-full relative overflow-hidden bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#0a1128] via-[#050814] to-[#010206]">
        {/* Immersive 3D Earth Environment with Rings - Continuous Year Mode */}
        <Earth3D currentYear={currentData.year} energy={currentData.energy} carbon={currentData.carbon} />

        {/* Floating HUD Navbar */}
        <motion.nav 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 flex items-center justify-between bg-black/40 backdrop-blur-xl shadow-2xl rounded-full w-[95%] max-w-7xl border border-white/5"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center shadow-[0_0_15px_rgba(34,197,94,0.5)]">
              <Globe2 className="text-white relative z-10" size={24} />
            </div>
            <span className="font-['Outfit'] font-bold text-xl text-white tracking-widest uppercase hidden sm:block">
              PrithviLok<span className="text-green-400">.OS</span>
            </span>
          </div>
          
          {/* Deep Interactive Year Selection */}
          <YearDropdown yearMotion={yearMotion} />

          <div className="flex items-center gap-3">
            {/* Improved Premium "ENTER SYSTEM" Button */}
            <button 
              onClick={() => navigate('/dashboard')}
              className="px-8 py-3 rounded-full bg-white/10 backdrop-blur-md text-white font-bold text-sm tracking-[0.2em] uppercase transition-all duration-300
                         border border-white/20 shadow-[0_8px_32px_rgba(255,255,255,0.05)]
                         hover:bg-green-500 hover:border-green-400 hover:text-white hover:-translate-y-1 hover:shadow-[0_15px_40px_rgba(34,197,94,0.4)]"
            >
              Enter System
            </button>
          </div>
        </motion.nav>

        {/* Left Card: GREEN ENERGY */}
        <motion.div 
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="absolute left-[5%] top-1/2 -translate-y-1/2 z-40 hidden md:block"
        >
          <div className="border border-green-500/80 bg-black/60 backdrop-blur-md p-4 w-52 shadow-[0_0_30px_rgba(34,197,94,0.2)] rounded-sm relative overflow-hidden">
             {/* Decorative corner accents */}
             <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-green-400"></div>
             <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-green-400"></div>
             <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-green-400"></div>
             <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-green-400"></div>
             
             <h3 className="text-white text-[10px] font-bold tracking-widest uppercase border-b border-green-500/30 pb-2 mb-3">
                Green Energy
             </h3>
             
             <div className="flex items-end justify-between">
                <div className="text-5xl font-light text-white font-['Outfit'] tabular-nums tracking-tighter">
                   {Math.round(currentData.energy)}
                   <span className="text-2xl">%</span>
                </div>
                <div className="flex items-end gap-[2px] h-6 relative origin-bottom">
                   {[1,2,3,4,5].map(i => {
                      const isActive = (currentData.energy / 100) >= (i / 5);
                      return (
                         <div 
                           key={i} 
                           className={`w-1.5 transition-all duration-300 ${isActive ? 'bg-green-400 drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]' : 'bg-green-900/40'}`} 
                           style={{ height: `${i*4}px` }}
                         />
                      );
                   })}
                </div>
             </div>
          </div>
        </motion.div>

        {/* Right Card: CARBON LEVEL */}
        <motion.div 
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.7, duration: 1 }}
          className="absolute right-[5%] top-[40%] -translate-y-1/2 z-40 hidden md:block"
        >
          <div className="border border-red-500/80 bg-black/60 backdrop-blur-md p-4 w-52 shadow-[0_0_30px_rgba(239,68,68,0.2)] rounded-sm relative overflow-hidden">
             {/* Decorative corner accents */}
             <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-red-400"></div>
             <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-red-400"></div>
             <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-red-400"></div>
             <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-red-400"></div>
             
             <h3 className="text-white text-[10px] font-bold tracking-widest uppercase border-b border-red-500/30 pb-2 mb-3">
                Carbon Level
             </h3>
             
             <div className="flex items-end justify-between">
                <div className="text-5xl font-light text-white font-['Outfit'] tabular-nums tracking-tighter">
                   {Math.round(currentData.carbon)}
                   <span className="text-xl ml-1 text-red-400 font-bold">PPM</span>
                </div>
                <div 
                   className="w-4 h-4 rounded-sm border-2 border-red-500 bg-red-500/20 flex items-center justify-center mb-1 transition-opacity duration-300"
                   style={{ opacity: currentData.carbon > 380 ? 1 : 0.2, animation: currentData.carbon > 380 ? 'pulse 2s infinite' : 'none' }}
                >
                   <span className="text-red-400 text-[8px] font-black">!</span>
                </div>
             </div>
          </div>
        </motion.div>

        {/* Bottom Center Card: CLIMATE INDEX */}
        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9, duration: 1 }}
          className="absolute left-1/2 bottom-12 -translate-x-1/2 z-40 hidden md:block"
        >
          <div className="border border-cyan-500/80 bg-black/60 backdrop-blur-md p-4 w-52 shadow-[0_0_30px_rgba(6,182,212,0.2)] rounded-sm relative overflow-hidden">
             {/* Decorative corner accents */}
             <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-400"></div>
             <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-cyan-400"></div>
             <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-cyan-400"></div>
             <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-400"></div>
             
             <h3 className="text-white text-[10px] font-bold tracking-widest uppercase border-b border-cyan-500/30 pb-2 mb-3">
                Climate Index
             </h3>
             
             <div className="flex items-end justify-between">
                <div className="text-5xl font-light text-white font-['Outfit'] tabular-nums tracking-tighter">
                   {currentData.climate.toFixed(1)}
                </div>
                <div className="flex items-end gap-[2px] h-6 mb-1">
                   {[1,2,3,4,5].map(i => {
                      const isActive = (currentData.climate / 10) >= (i / 5);
                      const barColor = currentData.climate > 7.0 ? 'bg-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]' : 
                                       currentData.climate > 5.0 ? 'bg-orange-400 drop-shadow-[0_0_8px_rgba(251,146,60,0.8)]' : 
                                       'bg-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]';
                      return (
                         <div 
                           key={i} 
                           className={`w-1.5 transition-all duration-300 ${isActive ? barColor : 'bg-slate-700/40'}`} 
                           style={{ height: `${i*4}px` }}
                         />
                      );
                   })}
                </div>
             </div>
          </div>
        </motion.div>
      </div>
      {/* ───── END HERO ───── */}

      {/* Features Section — scrollable below hero */}
      <FeaturesSection />

    </div>
  );
};

export default Landing;
