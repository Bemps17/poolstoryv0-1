import { motion } from 'framer-motion';
import { useMemo } from 'react';

interface HomeProps {
  onStart: () => void;
}

export function Home({ onStart }: HomeProps) {
  // Utiliser des valeurs prédéfinies pour éviter Math.random
  const particles = useMemo(() => {
    const positions = [
      { x: 0.1, y: 0.2, duration: 3.2, delay: 0.1 },
      { x: 0.3, y: 0.8, duration: 4.5, delay: 0.8 },
      { x: 0.5, y: 0.3, duration: 3.8, delay: 0.3 },
      { x: 0.7, y: 0.6, duration: 4.2, delay: 0.6 },
      { x: 0.9, y: 0.4, duration: 3.6, delay: 0.4 },
      { x: 0.2, y: 0.7, duration: 4.8, delay: 0.7 },
      { x: 0.4, y: 0.1, duration: 3.4, delay: 0.2 },
      { x: 0.6, y: 0.9, duration: 4.1, delay: 0.9 },
      { x: 0.8, y: 0.5, duration: 3.9, delay: 0.5 },
      { x: 0.15, y: 0.35, duration: 4.3, delay: 0.15 },
      { x: 0.35, y: 0.65, duration: 3.7, delay: 0.65 },
      { x: 0.55, y: 0.25, duration: 4.6, delay: 0.25 },
      { x: 0.75, y: 0.75, duration: 3.3, delay: 0.75 },
      { x: 0.25, y: 0.45, duration: 4.4, delay: 0.45 },
      { x: 0.45, y: 0.15, duration: 3.5, delay: 0.35 },
      { x: 0.65, y: 0.85, duration: 4.7, delay: 0.85 },
      { x: 0.85, y: 0.55, duration: 3.1, delay: 0.55 },
      { x: 0.05, y: 0.95, duration: 4.0, delay: 0.95 },
      { x: 0.95, y: 0.05, duration: 3.0, delay: 0.0 },
      { x: 0.5, y: 0.5, duration: 4.9, delay: 1.0 }
    ];
    
    return positions.map((pos, i) => ({
      id: i,
      x: pos.x * (typeof window !== 'undefined' ? window.innerWidth : 1000),
      y: pos.y * (typeof window !== 'undefined' ? window.innerHeight : 1000),
      duration: pos.duration,
      delay: pos.delay
    }));
  }, []);
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-center px-4 relative overflow-hidden">
      {/* Particules de fond */}
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          initial={{ 
            x: particle.x,
            y: particle.y,
            opacity: 0
          }}
          animate={{
            y: [null, -100],
            opacity: [0, 0.5, 0]
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: "linear"
          }}
          className="absolute w-1 h-1 rounded-full bg-blue-400/30"
        />
      ))}
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-md mx-auto relative z-10"
      >
        {/* Logo avec effet de flottement */}
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1, y: [0, -10, 0] }}
          transition={{ 
            scale: { duration: 0.5, delay: 0.1 },
            y: { duration: 3, repeat: Infinity, ease: "easeInOut" }
          }}
          className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 shadow-2xl shadow-blue-500/30 mx-auto mb-12"
        />
        
        {/* Titre avec espacement aéré */}
        <motion.div className="space-y-6 mb-12">
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-5xl font-thin tracking-[0.3em] text-blue-400"
          >
            POOL
            <span className="text-white ml-2">STORY</span>
          </motion.h1>
          
          {/* Ligne décorative */}
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100px" }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="h-px bg-gradient-to-r from-transparent via-blue-400 to-transparent mx-auto"
          />
          
          {/* Description avec espacement */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-slate-400 text-lg tracking-wide leading-relaxed"
          >
            La précision rencontre l'élégance
          </motion.p>
        </motion.div>
        
        {/* Bouton avec animation subtile */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onStart}
          className="w-full py-4 bg-gradient-to-r from-blue-500/10 to-blue-600/10 hover:from-blue-500/20 hover:to-blue-600/20 border border-blue-500/30 rounded-2xl font-light text-xl tracking-widest transition-all backdrop-blur-sm"
        >
          COMMENCER
        </motion.button>
        
        {/* Points indicateurs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="flex justify-center gap-2 mt-8"
        >
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{ scale: [1, 1.2, 1] }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.2
              }}
              className="w-2 h-2 rounded-full bg-blue-400/50"
            />
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
