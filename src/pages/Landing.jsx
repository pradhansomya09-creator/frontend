import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Globe2 } from 'lucide-react';
import Earth3D from '../components/Earth3D';
import FeaturesSection from '../components/FeaturesSection';

const Landing = () => {
  const navigate = useNavigate();
  const [timeMode, setTimeMode] = useState('present'); 

  return (
    <div style={{ background: '#010206' }}>
      {/* ───── HERO — DO NOT MODIFY ───── */}
      <div className="min-h-screen w-full relative overflow-hidden bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#0a1128] via-[#050814] to-[#010206]">
        {/* Immersive 3D Earth Environment with Rings */}
        <Earth3D timeMode={timeMode} />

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
          
          {/* Time Shift Control */}
          <div className="flex items-center gap-2 bg-black/60 p-1 rounded-full border border-white/5">
            {['past', 'present', 'future'].map((t) => (
               <button
                 key={t}
                 onClick={() => setTimeMode(t)}
                 className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                   timeMode === t 
                     ? (t === 'past' ? 'bg-red-500/20 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.3)]' : 'bg-green-500/20 text-green-400 shadow-[0_0_10px_rgba(34,197,94,0.3)]')
                     : 'text-slate-500 hover:text-slate-300'
                 }`}
               >
                 {t === 'past' ? '1990' : t === 'present' ? '2024' : '2050'}
               </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {/* Enter System — direct nav */}
            <button 
              onClick={() => navigate('/dashboard')}
              className="px-6 py-2.5 rounded-full bg-white text-black font-bold text-sm tracking-widest uppercase hover:bg-green-400 hover:text-white transition-colors border border-transparent shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_20px_rgba(34,197,94,0.5)]"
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
                <div className="text-5xl font-light text-white font-['Outfit']">
                   {timeMode === 'past' ? '12' : timeMode === 'future' ? '98' : '72'}
                   <span className="text-2xl">%</span>
                </div>
                <div className="flex items-end gap-[2px] h-6">
                   {[1,2,3,4,5].map(i => (
                      <div key={i} className={`w-1.5 ${i <= (timeMode==='past'?1:(timeMode==='future'?5:4)) ? 'bg-green-400' : 'bg-green-900/40'}`} style={{ height: `${i*4}px` }}></div>
                   ))}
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
                <div className="text-5xl font-light text-white font-['Outfit']">
                   {timeMode === 'past' ? '410' : timeMode === 'future' ? '280' : '410'}
                   <span className="text-xl ml-1 text-red-400 font-bold">PPM</span>
                </div>
                <div className="w-4 h-4 rounded-sm border-2 border-red-500 bg-red-500/20 flex items-center justify-center animate-pulse mb-1">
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
                <div className="text-5xl font-light text-white font-['Outfit']">
                   {timeMode === 'past' ? '2.1' : timeMode === 'future' ? '9.5' : '6.8'}
                </div>
                <div className="flex items-end gap-[2px] h-6 mb-1">
                   {[1,2,3,4,5].map(i => (
                      <div key={i} className={`w-1.5 ${i <= (timeMode==='past'?2:(timeMode==='future'?5:4)) ? 'bg-orange-500' : 'bg-orange-900/40'}`} style={{ height: `${i*4}px` }}></div>
                   ))}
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
