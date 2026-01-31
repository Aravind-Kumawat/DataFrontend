import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiCpu, FiBox, FiActivity, FiHexagon } from "react-icons/fi";

const LandingPage = () => {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#050505] text-white font-sans selection:bg-purple-500/30 flex flex-col items-center justify-center">

      {/* ================= CUSTOM ANIMATIONS ================= */}
      <style>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-22px); }
          100% { transform: translateY(0px); }
        }
        @keyframes float-delayed {
          0% { transform: translateY(0px); }
          50% { transform: translateY(18px); }
          100% { transform: translateY(0px); }
        }
        @keyframes pulse-glow {
          0%,100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.9; transform: scale(1.12); }
        }
        @keyframes shimmer {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 7s ease-in-out infinite; }
        .animate-pulse-glow { animation: pulse-glow 5s ease-in-out infinite; }
        .animate-shimmer {
          background-size: 200% 200%;
          animation: shimmer 6s linear infinite;
        }
        .bg-grid-pattern {
          background-image:
            linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px);
          background-size: 50px 50px;
        }
      `}</style>

      {/* ================= BACKGROUND ================= */}
      <div className="absolute inset-0 bg-grid-pattern pointer-events-none" />

      {/* Glowing Orbs */}
      <div className={`absolute -top-40 left-1/4 w-[520px] h-[520px] bg-purple-600/30 rounded-full blur-[150px] mix-blend-screen animate-pulse-glow transition-all duration-[2000ms] ${loaded ? "opacity-100" : "opacity-0"}`} />
      <div className={`absolute -bottom-40 right-1/4 w-[620px] h-[620px] bg-indigo-600/25 rounded-full blur-[160px] mix-blend-screen animate-pulse-glow transition-all duration-[2000ms] delay-300 ${loaded ? "opacity-100" : "opacity-0"}`} />

      {/* Floating Tech Icons */}
      <div className="absolute top-1/4 left-1/5 animate-float opacity-30">
        <FiHexagon size={44} className="text-purple-300" />
      </div>
      <div className="absolute bottom-1/3 right-1/4 animate-float-delayed opacity-25">
        <FiBox size={64} className="text-indigo-300 rotate-12" />
      </div>
      <div className="absolute top-1/3 right-16 animate-pulse opacity-10">
        <FiActivity size={110} className="text-white" />
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">

        {/* Status Badge */}
        <div className={`inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-10 transition-all duration-1000 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75 animate-ping" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500" />
          </span>
          <span className="text-xs font-bold tracking-[0.25em] uppercase text-purple-200">
            System Operational v2.0
          </span>
        </div>

        {/* Hero */}
        <h1 className={`text-6xl md:text-8xl font-black tracking-tighter mb-6 transition-all duration-1000 delay-200 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-14"}`}>
          <span className="block text-white drop-shadow-2xl">INVENTORY</span>
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 animate-shimmer">
            REIMAGINED
          </span>
        </h1>

        {/* Subtext */}
        <p className={`text-lg md:text-xl text-gray-400 mb-12 max-w-xl mx-auto leading-relaxed transition-all duration-1000 delay-500 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          The AI-driven console that predicts demand, automates sales, and connects vendors in a single heartbeat.
        </p>

        {/* CTA */}
        <div className={`transition-all duration-1000 delay-700 ${loaded ? "opacity-100 scale-100" : "opacity-0 scale-90"}`}>
          <Link
            to="/landing-page"
            className="group relative inline-flex items-center justify-center px-14 py-5 font-bold text-lg"
          >
            <span className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 blur opacity-40 group-hover:opacity-100 group-hover:blur-md transition" />
            <span className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600" />
            <span className="relative flex items-center gap-3">
              Get Started
              <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
            </span>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-8 w-full text-center text-xs tracking-widest uppercase text-white/30">
        Powered by Neural Engine • Secure Connection
      </div>
    </div>
  );
};

export default LandingPage;