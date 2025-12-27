import { Target, Circle, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { AccordionItem } from './Accordion';

export function BillardGuideModern() {
  const [expandedSection] = useState<string | null>('basics');

interface GuideItem {
  title: string;
  description: string;
  tip?: string;
  visual?: string;
}

interface GuideSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: GuideItem[];
}

const sections: GuideSection[] = [
    {
      id: 'basics',
      title: '📐 Repères essentiels',
      icon: <Target size={18} />,
      content: [
        {
          title: 'Ligne médiane',
          description: 'Divise la table en deux parties égales',
          visual: 'ligne'
        },
        {
          title: 'Ligne de départ (Baulk)',
          description: 'Zone où la blanche est placée au début',
          visual: 'ligne'
        },
        {
          title: 'Points de repère (spots)',
          description: 'Positions prédéfinies pour les billes',
          visual: 'points'
        },
        {
          title: 'Poche centrale',
          description: 'La plus difficile, angle de 90°',
          visual: 'poche'
        }
      ]
    },
    {
      id: 'exercises',
      title: '🎯 Exercices fondamentaux',
      icon: <Target size={18} />,
      content: [
        {
          title: 'Stop shot',
          description: 'La blanche s\'arrête net après impact',
          tip: 'Frappe basse et douce'
        },
        {
          title: 'Follow shot',
          description: 'La blanche suit la bille objet',
          tip: 'Frappe haute et progressive'
        },
        {
          title: 'Draw shot',
          description: 'La blanche revient en arrière',
          tip: 'Frappe très basse avec effet'
        },
        {
          title: 'Angle 90°',
          description: 'Maîtriser les angles droits',
          tip: 'Viser le quart de la bille objet'
        }
      ]
    },
    {
      id: 'technique',
      title: '🎱 Technique de base',
      icon: <Circle size={18} />,
      content: [
        {
          title: 'Grip du talon',
          description: 'Détendu mais ferme, comme une poignée de main',
          tip: 'Pas de tension dans le poignet'
        },
        {
          title: 'Flèche',
          description: 'Parallèle à la table, mouvement fluide',
          tip: 'Le coude est le point pivot'
        },
        {
          title: 'Visée',
          description: 'Alignement : œil-flèche-bille blanche-cible',
          tip: 'Visez la bille objet, pas la poche'
        },
        {
          title: 'Respiration',
          description: 'Inspirez avant la frappe, expirez pendant',
          tip: 'Ne retenez pas votre souffle'
        }
      ]
    },
    {
      id: 'rules',
      title: '📖 Règles du jeu',
      icon: <BookOpen size={18} />,
      content: [
        {
          title: 'Objectif du jeu',
          description: 'Empocher toutes les billes de votre groupe (rouges ou jaunes), puis la bille noire pour gagner.',
          tip: 'La bille noire doit être empochée dans un coup séparé'
        },
        {
          title: 'La casse',
          description: 'Placez la blanche n\'importe où dans la zone de départ (baulk). Une casse est légale si 3 billes franchissent la ligne médiane ou sont empochées.',
          tip: 'Si la noire est empochée à la casse, elle est replacée'
        },
        {
          title: 'Choix des groupes',
          description: 'Le groupe (rouge ou jaune) est déterminé par la première bille empochée légalement après la casse.',
          tip: 'La table est "ouverte" jusqu\'au premier empochage valide'
        },
        {
          title: 'Fautes principales',
          description: 'Empocher la blanche, toucher une autre bille en premier, ne pas avoir un pied au sol, ou jouer hors de son tour.',
          tip: 'Après une faute, l\'adversaire a "balle en main"'
        },
        {
          title: 'Fin de partie',
          description: 'Le joueur qui empoché toutes ses billes puis la noire légalement gagne. Empocher la noire trop tôt fait perdre.',
          tip: 'La noire doit être annoncée si elle n\'est pas dans sa poche de destination'
        }
      ]
    }
  ];

  const renderVisual = (type: string) => {
    switch (type) {
      case 'ligne':
        return (
          <div className="w-full h-12 bg-slate-800 rounded relative overflow-hidden">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-blue-400" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-blue-400 rounded-full" />
          </div>
        );
      case 'points':
        return (
          <div className="w-full h-12 bg-slate-800 rounded relative p-2">
            <div className="grid grid-cols-3 gap-2 h-full">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="w-full h-full bg-slate-700 rounded-full border border-slate-600" />
              ))}
            </div>
          </div>
        );
      case 'poche':
        return (
          <div className="w-full h-12 bg-slate-800 rounded relative">
            <div className="absolute top-1/2 right-0 w-6 h-6 bg-slate-700 rounded-l-full border-2 border-slate-600" />
            <div className="absolute top-1/2 left-1/3 w-8 h-0.5 bg-green-400" />
            <div className="absolute top-1/2 left-1/3 w-0.5 h-8 bg-green-400" />
          </div>
        );
      default:
        return <div className="w-full h-12 bg-slate-800 rounded" />;
    }
  };

  return (
    <div className="space-y-3">
      {sections.map((section) => (
        <AccordionItem
          key={section.id}
          title={section.title}
          defaultOpen={expandedSection === section.id}
          icon={section.icon}
        >
          <div className="space-y-3">
            {section.content.map((item, index) => (
              <div key={index} className="p-3 rounded-lg bg-slate-800/30 hover:bg-slate-800/50 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-300">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-base font-semibold text-slate-200 mb-1">
                      {item.title}
                    </h4>
                    <p className="text-sm text-slate-400 mb-2">
                      {item.description}
                    </p>
                    {item.tip && (
                      <p className="text-xs text-blue-400 italic mb-2">
                        💡 {item.tip}
                      </p>
                    )}
                    {item.visual && (
                      <div className="mt-2">
                        {renderVisual(item.visual)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </AccordionItem>
      ))}
    </div>
  );
}
