import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, MessageSquare, X, Send, ArrowRight, CornerDownLeft, Shield } from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

// Administrative bylaws and rules database for Pins Bleus
const BYLAWS_KNOWLEDGE: Record<string, string> = {
  default: "Je n'ai pas trouvé de mention spécifique dans les règlements de copropriété enregistrés des Pins Bleus. Les articles 9 de la loi du 10 Juillet 1965 rappellent que les résidents jouissent librement des parties privatives sous condition de ne porter atteinte ni aux droits des autres copropriétaires ni à la destination de l'immeuble. Posez-moi une question sur le bruit, la climatisation, les ordures ou les travaux !",
  bruit: "Concernant les nuisances sonores, le Règlement de copropriété des Pins Bleus (article 14) stipule :\n- Les travaux bruyants de bricolage ou de jardinage sont autorisés uniquement : du Lundi au Vendredi de 8h30 à 12h00 et de 14h00 à 19h00, le Samedi de 9h00 à 12h00 et de 15h00 à 19h00. Ils sont STRICTEMENT interdits les dimanches et jours fériés.\n- Tapage nocturne : Tout bruit anormal de comportement constaté entre 22h et 7h peut faire l'objet d'un signalement direct au syndic.",
  climatisation: "L'installation de moteurs ou compresseurs extérieurs de climatisation est soumise à des règles d'esthétique strictes (Article 22 du Règlement) :\n- Il est interdit de percer les façades sans l'accord de l'assemblée générale ordinaire (vote à la majorité absolue de l'article 25).\n- Les boîtiers doivent être de couleur blanche ou beige, posés au sol sur les balcons, et équipés de dispositifs anti-vibrations silencieux.",
  ag: "La prochaine Assemblée Générale Ordinaire se tiendra le Jeudi 25 Juin 2026 à 18h30 à la Salle Municipale Europe. Trois résolutions critiques sont à l'ordre du jour, notamment l'approbation des comptes annuels et le mandat de ravalement de la façade Sud.",
  panne: "Pour déclarer une panne d'équipements communs (chauffage, éclairage, ascenseur) :\n- Rendez-vous sur notre onglet 'Incidents & Pannes' dans le menu principal.\n- Cliquez sur 'Signaler un incident', décrivez le problème et spécifiez la localisation.\n- Le Syndic examine le dossier et délègue un réparateur sous 48 heures. En cas d'urgence absolue, contactez l'astreinte téléphonique au 01.44.55.66.77.",
  poubelles: "La gestion des déchets est définie à l'article 11 du règlement de copropriété :\n- Les containers d'ordures ménagères (gris) et de tri sélectif (jaune) sont accessibles dans le local dédié au RDC du bâtiment A.\n- Les ordures doivent être ensachées. Les encombrants volumineux doivent être déposés directement à la déchetterie Nice-Ouest, leur abandon dans les parties communes est passible d'une amende de 150 € après mise en demeure.",
  animaux: "Les animaux de compagnie sont tolérés au sein de la résidence (Article 85) à condition qu'ils ne causent aucun dommage, bruit intempestif ou pollution des parties communes (notamment les pelouses du jardin). Les chiens doivent obligatoirement être tenus en laisse dans les escaliers et le hall."
};

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init-1',
      sender: 'ai',
      text: 'Bonjour ! Je suis l\'Assistant Virtuel de la Résidence Les Pins Bleus. Je suis formé sur le règlement officiel de copropriété et les procès-verbaux de la copropriété. Comment puis-je vous aider ?',
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const threadEndRef = useRef<HTMLDivElement>(null);

  // Auto Scroll Chat
  useEffect(() => {
    if (threadEndRef.current) {
      threadEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleQuery = (text: string) => {
    if (!text.trim()) return;

    // Append User Message
    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInputVal('');
    setIsTyping(true);

    // Parse queries against standard keys
    const lowerText = text.toLowerCase();
    let replyKey = 'default';
    
    if (lowerText.includes('bruit') || lowerText.includes('travaux') || lowerText.includes('heure') || lowerText.includes('dimanche')) {
      replyKey = 'bruit';
    } else if (lowerText.includes('clim') || lowerText.includes('climatisation') || lowerText.includes('façade')) {
      replyKey = 'climatisation';
    } else if (lowerText.includes('ag') || lowerText.includes('assemblée') || lowerText.includes('vote')) {
      replyKey = 'ag';
    } else if (lowerText.includes('panne') || lowerText.includes('fuite') || lowerText.includes('ascenseur') || lowerText.includes('casse')) {
      replyKey = 'panne';
    } else if (lowerText.includes('poubelle') || lowerText.includes('déchet') || lowerText.includes('ordure')) {
      replyKey = 'poubelles';
    } else if (lowerText.includes('chien') || lowerText.includes('chat') || lowerText.includes('animal') || lowerText.includes('animaux')) {
      replyKey = 'animaux';
    }

    const aiAnswer = BYLAWS_KNOWLEDGE[replyKey];

    // Emulate streaming reply delay
    setTimeout(() => {
      setIsTyping(false);
      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: aiAnswer,
        timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    }, 1200);
  };

  const handleBtnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleQuery(inputVal);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end" id="ai-copro-assistant-root">
      
      {/* Floating Action Button with ambient light pulse */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="cursor-pointer bg-slate-900 hover:bg-slate-800 text-white p-4 rounded-full shadow-2xl relative flex items-center gap-2 group border border-slate-700 transition-all duration-300 hover:scale-105 active:scale-95"
          id="btn-ai-assistant-toggle"
        >
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-slate-900 animate-pulse"></span>
          <Sparkles className="w-5 h-5 text-indigo-400 group-hover:rotate-12 transition-transform duration-300" />
          <span className="text-xs font-black tracking-tight px-1 hidden md:inline">Assistant IA Copro</span>
        </button>
      )}

      {/* Floating Chat Container resembling polished dashboard pane */}
      {isOpen && (
        <div className="bg-white rounded-2xl w-80 md:w-96 h-[480px] border border-slate-200 shadow-2xl flex flex-col justify-between overflow-hidden animate-fade-in" id="ai-assistant-window">
          
          {/* Header Panel */}
          <div className="bg-slate-900 text-white px-4 py-3.5 flex items-center justify-between border-b border-slate-700">
            <div className="flex items-center gap-2">
              <div className="p-1 bg-indigo-500/10 text-indigo-400 rounded-lg">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="text-left">
                <h4 className="font-bold text-xs tracking-tight">Conseiller IA Copropriété</h4>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shrink-0"></span>
                  <span className="text-[9px] text-slate-400 font-medium">Bylaws model v1.4 • Synthèse en cours</span>
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => setIsOpen(false)}
              className="cursor-pointer text-slate-450 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Logs Feed */}
          <div className="grow p-4 overflow-y-auto space-y-4 bg-slate-50/50" id="ai-chat-feed">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`p-3 rounded-2xl text-[11px] font-semibold leading-relaxed max-w-[85%] text-left ${
                  msg.sender === 'user' 
                    ? 'bg-slate-900 text-white rounded-tr-none' 
                    : 'bg-white text-slate-800 rounded-tl-none border border-slate-150 shadow-xs'
                }`}>
                  {msg.text.split('\n').map((para, i) => (
                    <p key={i} className={i > 0 ? 'mt-1.5' : ''}>{para}</p>
                  ))}
                </div>
                <span className="text-[8px] text-slate-400 font-mono mt-1 px-1">{msg.timestamp}</span>
              </div>
            ))}

            {isTyping && (
              <div className="flex flex-col items-start gap-1">
                <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-slate-150 text-[10px] text-slate-450 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  <span>Analyse du Règlement de copropriété...</span>
                </div>
              </div>
            )}
            <div ref={threadEndRef}></div>
          </div>

          {/* Quick interactive Chips */}
          <div className="px-4 py-2 border-t border-slate-100 flex flex-wrap gap-1.5 justify-start bg-white">
            <button
              onClick={() => handleQuery("Quels bruits sont tolérés ?")}
              className="cursor-pointer text-[9px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full text-left"
            >
              🕒 Heures de bruit ?
            </button>
            <button
              onClick={() => handleQuery("Puis-je installer une climatisation ?")}
              className="cursor-pointer text-[9px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full text-left"
            >
              ❄️ Clés Climatisation
            </button>
            <button
              onClick={() => handleQuery("Comment déclarer une panne d'ascenseur ?")}
              className="cursor-pointer text-[9px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full text-left"
            >
              🔧 Déclarer panne ?
            </button>
            <button
              onClick={() => handleQuery("Règles poubelles ?")}
              className="cursor-pointer text-[9px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full text-left"
            >
              ♻️ Local Déchets ?
            </button>
          </div>

          {/* Input Panel */}
          <form onSubmit={handleBtnSubmit} className="p-3 border-t border-slate-150 flex gap-2 items-center bg-white">
            <input
              type="text"
              placeholder="Posez une question règlementaire..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="grow p-2 pl-3 border border-slate-250 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
            <button
              type="submit"
              className="cursor-pointer p-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-all shadow-md shrink-0 focus:outline-none"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}
