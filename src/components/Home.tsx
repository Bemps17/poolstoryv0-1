import { motion } from 'framer-motion';
import { useMemo } from 'react';

interface HomeProps {
  onStart: () => void;
}

export function Home({ onStart }: HomeProps) {
  // Générer les particules avec des positions aléatoires une seule fois
  const particles = useMemo(() => {
    return [...Array(20)].map((_, i) => ({
      id: i,
      x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
      y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1000),
      duration: 3 + Math.random() * 2,
      delay: Math.random() * 2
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
