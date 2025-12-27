import { motion } from 'framer-motion';
import { Circle } from 'lucide-react';

export function Loader() {
  return (
    <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center z-50">
      {/* Logo animé */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="mb-8"
      >
        <div className="relative">
          {/* Cercles extérieurs qui tournent */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 w-24 h-24 rounded-full border-4 border-blue-500/20 border-t-blue-500"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute inset-2 w-20 h-20 rounded-full border-4 border-purple-500/20 border-t-purple-500"
          />
          
          {/* Icône centrale */}
          <div className="relative w-24 h-24 rounded-full bg-slate-900 flex items-center justify-center border border-slate-700">
            <Circle size={48} className="text-blue-400 fill-blue-400/20" />
          </div>
        </div>
      </motion.div>

      {/* Texte */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold text-white mb-2">PoolStory</h1>
        <p className="text-slate-400">Application de billard professionnelle</p>
      </motion.div>

      {/* Points de chargement */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="flex gap-2 mt-8"
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ y: [0, -10, 0] }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: i * 0.1,
              ease: "easeInOut"
            }}
            className="w-3 h-3 rounded-full bg-blue-400"
          />
        ))}
      </motion.div>

      {/* Progress bar */}
      <motion.div
        initial={{ width: 0, opacity: 0 }}
        animate={{ width: "200px", opacity: 1 }}
        transition={{ duration: 1, delay: 0.6 }}
        className="mt-12 h-1 bg-slate-800 rounded-full overflow-hidden"
      >
        <motion.div
          animate={{ x: "-100%" }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-full h-full bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500"
        />
      </motion.div>
    </div>
  );
}
