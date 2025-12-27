import { motion } from 'framer-motion';

export function Loader() {
  return (
    <div className="fixed inset-0 bg-slate-950 flex items-center justify-center z-50">
      {/* Logo moderne */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative"
      >
        {/* Cercle extérieur animé */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 rounded-full border-2 border-blue-500/20 border-t-blue-500"
        />
        
        {/* Icône billard simplifiée */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 shadow-lg shadow-blue-500/25" />
        </div>
      </motion.div>
    </div>
  );
}
