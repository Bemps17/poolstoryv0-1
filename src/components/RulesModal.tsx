import { X, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RulesModal({ isOpen, onClose }: RulesModalProps) {
  const [language, setLanguage] = useState<'fr' | 'en'>('fr');

  const rulesContent = {
    fr: {
      title: 'RÈGLES INTERNATIONALES DU BILLARD ANGLAIS (8-POOL)',
      sections: [
        {
          title: '1. ESPRIT DU JEU',
          content: 'Le jeu est connu sous le nom de "Billard Anglais International" (International Eightball Pool) avec des règles qui doivent être appliquées de manière sportive à tout moment.'
        },
        {
          title: '2. ÉQUIPEMENT & DISPOSITION DE LA TABLE',
          content: `Tout équipement généralement accepté dans l'industrie est autorisé. Le billard anglais international se joue sur une table rectangulaire à six poches avec six bandes.

Équipement autorisé :
• Une blanche appelée bille de choc (cue ball)
• Deux groupes de billes objets : sept rouges et sept jaunes
• Une bille noire (la 8)
• Repos, râteau, araignée, croix (accessoires de chevalet)
• Queues réglementaires`
        },
        {
          title: '3. OBJECTIF DU JEU',
          content: 'Le billard anglais international se joue avec une bille blanche et quinze billes objets (sept rouges, sept jaunes et une noire). Un joueur doit empocher toutes les billes d\'un groupe, tandis que l\'autre joueur doit empocher les billes de couleur alternée. Le joueur qui empoche tout son groupe PUIS empoche légalement la bille noire gagne la partie. La bille noire doit être empochée dans un coup séparé.'
        },
        {
          title: '4. LA CASSE',
          content: `• Un "Lag for Break" détermine qui casse en premier avec un format de casse alternée par la suite.
• Pour commencer une manche, le joueur qui casse doit positionner la bille blanche n'importe où dans la zone de départ (baulk).
• La casse sera considérée comme "Casse Légale" si le joueur obtient un minimum de trois points cumulatifs :
  - 1 point par bille objet empochée (bille noire incluse)
  - 1 point par bille objet ayant franchi une ligne imaginaire entre les deux poches centrales
• Si la bille noire est empochée lors de la casse, elle est toujours replacée après que toutes les billes se soient immobilisées.`
        },
        {
          title: '5. FORMATION DES BILLES',
          content: 'Disposer comme indiqué avec la bille noire sur le point de mouche. La bille de tête sur le marqueur supérieur de la ligne de rack.'
        },
        {
          title: '6. EN JEU',
          content: `**Décision des groupes :**
Les groupes sont décidés lors de la première bille légalement empochée. La table est considérée comme "ouverte" tant que le choix des groupes (rouge ou jaune) n'a pas encore été déterminé.

**Continuation d'une manche :**
Si un coup légal est joué et que la/les bille(s) du groupe du joueur sont empochées, le jeu continue et le joueur a droit à un coup supplémentaire.

**Coups de combinaison :**
Les billes objets des deux groupes peuvent être empochées sans pénalité en un seul coup de "combinaison". Les coups de combinaison n'ont pas besoin d'être annoncés.

**Fautes standards :**
• Empocher la bille blanche
• Jouer de l'extérieur du baulk quand obligé de jouer depuis le baulk
• Toucher accidentellement toute bille autre que la bille blanche
• Jouer un coup avant que toutes les billes ne soient immobilisées
• Coaching pendant une manche
• Quitter la zone de jeu sans permission
• Jouer un "Push Shot"
• Double frappe de la bille blanche
• Ne pas effectuer un "Coup Légal"
• Jouer sans avoir au moins un pied touchant le sol`
        },
        {
          title: '7. FIN DE MANCHE',
          content: 'Une manche est terminée lorsque la bille noire est empochée lors d\'un coup légal et que toutes les billes se sont immobilisées, ou dans une situation de "perte de manche".'
        }
      ]
    },
    en: {
      title: 'INTERNATIONAL EIGHTBALL POOL RULES',
      sections: [
        {
          title: '1. SPIRIT OF THE GAME',
          content: 'The game shall be known as \'International eightball pool\' with rules that must be played in a sporting manner at all times.'
        },
        {
          title: '2. EQUIPMENT & TABLE LAYOUT',
          content: `All equipment that is generally accepted throughout the industry is permitted. International eight-ball pool is played on a six-pocket rectangular table with six cushions.

Equipment permitted:
• A white called a cue ball
• Two groups of object balls: seven reds and seven yellows
• An eight-ball
• Spider, rest, gooseneck rest, cross rest
• Prescribed cues`
        },
        {
          title: '3. THE OBJECT OF THE GAME',
          content: 'International eight-ball pool is played with a cue ball and fifteen object balls (seven red, seven yellow and an eight-ball). One player must pocket all balls of one group, while the other player must pocket the alternate coloured balls. The player who pockets their entire group and THEN legally pockets the eight-ball wins the game. The eight-ball must be potted in a separate shot.'
        },
        {
          title: '4. THE BREAK',
          content: `• A "Lag for Break" shall determine who breaks first with an alternating break format taking place thereafter.
• To commence a frame, the player breaking shall position the cue ball anywhere in baulk.
• The Break will be deemed a 'Legal Break' if the player obtains a minimum of three cumulative points:
  - 1 point for each object ball potted (eight-ball included)
  - 1 point for each object ball that has passed the center line
• If the eight-ball is potted off the break, it is always re-spotted after all balls have come to rest.`
        },
        {
          title: '5. THE RACK',
          content: 'Arrange as shown with the eight-ball on the eight-ball spot. Top apex ball on the head marker of the rack line.'
        },
        {
          title: '6. IN PLAY',
          content: `**Deciding groups:**
Groups are decided on the first ball legally potted. The table is considered an "open" table when the choice of groups has not yet been determined.

**Continuing a frame:**
If a legal shot is played and ball(s) from the player's own group are potted, play continues and the player is entitled to an additional shot.

**Combination shots:**
Object balls from both groups can be potted without penalty in a single 'combination' shot. Combination shots do not have to be called.

**Standard fouls:**
• Potting the cue ball - "In Off"
• Playing from outside baulk when obliged to play from Baulk
• Accidentally striking any ball other than the cue ball
• Playing a shot before all balls have come to rest
• Coaching during a frame
• Leaving the playing area without permission
• Playing a "Push Shot"
• Double-hitting the cue ball
• Failing to perform a "Legal Shot"
• Playing a shot while not having at least one foot touching the floor`
        },
        {
          title: '7. COMPLETION OF A FRAME',
          content: 'A frame is over when the eight-ball is potted on a legal shot and all the balls have come to rest or in a \'loss of frame\' situation.'
        }
      ]
    }
  };

  const currentRules = rulesContent[language];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-4 md:inset-8 lg:inset-16 bg-slate-900 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden border border-slate-700"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-700 bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <BookOpen size={20} className="text-blue-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-100">
                    Règles Ultimate Pool
                  </h2>
                  <p className="text-sm text-slate-400">
                    International Eightball Pool Rules
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Language Toggle */}
                <div className="flex gap-2 bg-slate-800 rounded-lg p-1">
                  <button
                    onClick={() => setLanguage('fr')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      language === 'fr'
                        ? 'bg-blue-500 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    🇫🇷 Français
                  </button>
                  <button
                    onClick={() => setLanguage('en')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      language === 'en'
                        ? 'bg-blue-500 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    🇬🇧 English
                  </button>
                </div>

                <button
                  onClick={onClose}
                  className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors"
                  aria-label="Fermer"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <h3 className="text-2xl font-bold text-slate-100 mb-6">
                {currentRules.title}
              </h3>

              {currentRules.sections.map((section, index) => (
                <div key={index} className="space-y-3">
                  <h4 className="text-lg font-semibold text-blue-400">
                    {section.title}
                  </h4>
                  <div className="text-slate-300 leading-relaxed whitespace-pre-line">
                    {section.content}
                  </div>
                  {index < currentRules.sections.length - 1 && (
                    <div className="h-px bg-slate-700/50 my-6" />
                  )}
                </div>
              ))}

              {/* Footer note */}
              <div className="mt-8 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                <p className="text-xs text-slate-400 text-center">
                  {language === 'fr' 
                    ? 'Version complète disponible dans docs/ReglesUtimateFrancais.md'
                    : 'Full version available in docs/ultimateRulesEnglish.md'
                  }
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
