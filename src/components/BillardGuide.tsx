import { Target, Circle, Square, Triangle, Zap, Trophy, Info, Play } from 'lucide-react';
import { Accordion, AccordionItem } from './Accordion';

export function BillardGuide() {
  return (
    <div className="space-y-4">
      {/* Repères de base */}
      <Accordion>
        <AccordionItem 
          title="📐 Repères de base du billard anglais" 
          defaultOpen={true}
          icon={<Target size={16} className="text-blue-400" />}
        >
          <div className="space-y-4 text-xs text-slate-300">
            <div>
              <h4 className="font-semibold text-slate-200 mb-2 flex items-center gap-2">
                <Square size={14} className="text-blue-400" />
                🟦 Lignes et points
              </h4>
              <ul className="space-y-1 ml-6">
                <li>• <span className="text-slate-400">Ligne de casse (baulk line)</span> : ligne transversale à ~29 cm de la bande basse</li>
                <li>• <span className="text-slate-400">D (demi-cercle)</span> : zone de départ</li>
                <li>• <span className="text-slate-400">Spot noir</span> : centre géométrique de la table</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-slate-200 mb-2 flex items-center gap-2">
                <Circle size={14} className="text-green-400" />
                Poches
              </h4>
              <ul className="space-y-1 ml-6">
                <li>• 4 poches d'angle</li>
                <li>• 2 poches centrales (les plus traîtres)</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-slate-200 mb-2 flex items-center gap-2">
                <Triangle size={14} className="text-purple-400" />
                🎯 Numérotation imaginaire
              </h4>
              <ul className="space-y-1 ml-6">
                <li>• <span className="text-slate-400">Zone basse</span> : côté D</li>
                <li>• <span className="text-slate-400">Zone haute</span> : côté opposé</li>
                <li>• <span className="text-slate-400">Quart gauche / droit</span></li>
                <li>• <span className="text-slate-400">Axe central</span> : ligne imaginaire du centre bas → centre haut</li>
              </ul>
            </div>
          </div>
        </AccordionItem>

        {/* Exercices fondamentaux */}
        <AccordionItem 
          title="🧠 Exercices fondamentaux (8-Pool Anglais)" 
          icon={<Trophy size={16} className="text-yellow-400" />}
        >
          <div className="space-y-4">
            {/* Exercice 1 */}
            <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/30">
              <div className="flex items-start gap-2 mb-2">
                <span className="text-lg">1️⃣</span>
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-200 flex items-center gap-2">
                    <Zap size={14} className="text-blue-400" />
                    Stop Shot parfait (contrôle absolu)
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">La pétanque du billard : si tu maîtrises ça, tu maîtrises tout.</p>
                </div>
              </div>
              
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-400">🎯 Objectif :</span>
                  <p className="text-slate-300 ml-4">Toucher la bille objet, la rentrer, la blanche s'arrête net après l'impact</p>
                </div>
                
                <div>
                  <span className="text-slate-400">📍 Placement :</span>
                  <ul className="text-slate-300 ml-4 mt-1">
                    <li>🔴 Bille objet : sur l'axe central, à 30 cm d'une poche d'angle</li>
                    <li>⚪ Bille blanche : dans l'axe, à 40 cm de la bille objet</li>
                  </ul>
                </div>
                
                <div>
                  <span className="text-slate-400">🧪 Variante :</span>
                  <p className="text-slate-300 ml-4">Reculer la blanche de 10 cm à chaque réussite, puis changer de poche</p>
                </div>
              </div>
            </div>

            {/* Exercice 2 */}
            <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/30">
              <div className="flex items-start gap-2 mb-2">
                <span className="text-lg">2️⃣</span>
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-200 flex items-center gap-2">
                    <Target size={14} className="text-green-400" />
                    Poches centrales (le cauchemar)
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">Si tu rentres les poches centrales, les angles deviennent faciles.</p>
                </div>
              </div>
              
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-400">🎯 Objectif :</span>
                  <p className="text-slate-300 ml-4">Apprendre à viser fin, sans forcer</p>
                </div>
                
                <div>
                  <span className="text-slate-400">📍 Placement :</span>
                  <ul className="text-slate-300 ml-4 mt-1">
                    <li>🔴 Bille objet : à 10-15 cm devant la poche centrale, légèrement décalée</li>
                    <li>⚪ Blanche : à 60-80 cm, légèrement excentrée</li>
                  </ul>
                </div>
                
                <div>
                  <span className="text-slate-400">🎯 Consigne :</span>
                  <p className="text-slate-300 ml-4">Coup doux, visée précise, pas de side au début</p>
                </div>
              </div>
            </div>

            {/* Exercice 3 */}
            <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/30">
              <div className="flex items-start gap-2 mb-2">
                <span className="text-lg">3️⃣</span>
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-200 flex items-center gap-2">
                    <Play size={14} className="text-purple-400" />
                    Une bille = un plan (jeu positionnel)
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">Le 8-pool anglais se gagne au placement, pas à la frappe.</p>
                </div>
              </div>
              
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-400">🎯 Objectif :</span>
                  <p className="text-slate-300 ml-4">Rentrer la bille ET placer la blanche pour le coup suivant</p>
                </div>
                
                <div>
                  <span className="text-slate-400">📍 Placement :</span>
                  <ul className="text-slate-300 ml-4 mt-1">
                    <li>🔴 Bille objet : à mi-distance entre centre et poche d'angle</li>
                    <li>⚪ Blanche : où tu veux dans la moitié basse</li>
                  </ul>
                </div>
                
                <div>
                  <span className="text-slate-400">🎯 Règle :</span>
                  <p className="text-slate-300 ml-4">Tu annonces la poche ET la zone où la blanche doit finir</p>
                </div>
              </div>
            </div>

            {/* Exercice 4 */}
            <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/30">
              <div className="flex items-start gap-2 mb-2">
                <span className="text-lg">4️⃣</span>
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-200 flex items-center gap-2">
                    <Triangle size={14} className="text-orange-400" />
                    Libération de paquet (très réaliste match)
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">Astuce : toujours taper la bille extérieure du paquet.</p>
                </div>
              </div>
              
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-400">🎯 Objectif :</span>
                  <p className="text-slate-300 ml-4">Ouvrir un groupe sans perdre le contrôle</p>
                </div>
                
                <div>
                  <span className="text-slate-400">📍 Placement :</span>
                  <ul className="text-slate-300 ml-4 mt-1">
                    <li>🔴 3 billes rouges collées : à 20-30 cm d'une bande</li>
                    <li>⚪ Blanche : à 40 cm, angle léger</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Exercice 5 */}
            <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/30">
              <div className="flex items-start gap-2 mb-2">
                <span className="text-lg">5️⃣</span>
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-200 flex items-center gap-2">
                    <Circle size={14} className="text-black" />
                    Spécial 8-ball finale
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">Le joueur qui gagne pense 2 coups à l'avance, comme aux échecs.</p>
                </div>
              </div>
              
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-400">🎯 Objectif :</span>
                  <p className="text-slate-300 ml-4">Apprendre à placer la noire avant de la jouer</p>
                </div>
                
                <div>
                  <span className="text-slate-400">📍 Placement :</span>
                  <ul className="text-slate-300 ml-4 mt-1">
                    <li>⚫ Noire : proche d'une bande, à mi-table</li>
                    <li>⚪ Blanche : dans le quart opposé</li>
                  </ul>
                </div>
                
                <div>
                  <span className="text-slate-400">🚨 Interdit :</span>
                  <p className="text-slate-300 ml-4">Jouer la noire directement (d'abord placement, puis tentative)</p>
                </div>
              </div>
            </div>
          </div>
        </AccordionItem>

        {/* Routine d'entraînement */}
        <AccordionItem 
          title="🔁 Routine d'entraînement conseillée (20-30 min)" 
          icon={<Info size={16} className="text-cyan-400" />}
        >
          <div className="space-y-2 text-xs text-slate-300">
            <div className="flex items-center justify-between p-2 rounded bg-slate-800/30">
              <span className="text-slate-400">Stop shots</span>
              <span className="text-cyan-400 font-medium">5 min</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-slate-800/30">
              <span className="text-slate-400">Poches centrales</span>
              <span className="text-cyan-400 font-medium">5 min</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-slate-800/30">
              <span className="text-slate-400">Placement annoncé</span>
              <span className="text-cyan-400 font-medium">10 min</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-slate-800/30">
              <span className="text-slate-400">Situation noire</span>
              <span className="text-cyan-400 font-medium">5 min</span>
            </div>
            <p className="text-center text-slate-400 italic mt-3">
              👉 Court, efficace, sans se cramer.<br/>
              Comme un entraînement intelligent, pas un footing dans le mistral 🌬️
            </p>
          </div>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
