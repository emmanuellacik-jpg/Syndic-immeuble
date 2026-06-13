import React, { useMemo } from 'react';
import { 
  Building, 
  Users, 
  Wallet, 
  Calculator, 
  FileText, 
  AlertTriangle, 
  ArrowUpRight, 
  Clock, 
  CheckCircle,
  TrendingUp,
  Flame,
  ArrowRight
} from 'lucide-react';
import { CoOwner, Lot, Expense, Incident, AssemblyMeeting, Announcement } from '../types';

interface DashboardProps {
  currentRole: 'Copropriétaire' | 'Conseil Syndical' | 'Syndic';
  currentUser: CoOwner;
  coOwners: CoOwner[];
  lots: Lot[];
  expenses: Expense[];
  incidents: Incident[];
  meetings: AssemblyMeeting[];
  announcements: Announcement[];
  onNavigate: (tab: string) => void;
  onOpenReportIncident: () => void;
  onOpenAddExpense: () => void;
}

export default function Dashboard({
  currentRole,
  currentUser,
  coOwners,
  lots,
  expenses,
  incidents,
  meetings,
  announcements,
  onNavigate,
  onOpenReportIncident,
  onOpenAddExpense
}: DashboardProps) {

  // Dynamic calculations
  const totalReserve = 18450; // €
  const annualBudget = 22000; // €
  
  const totalSpent = useMemo(() => {
    return expenses
      .filter(e => e.status === 'Payé')
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const activeIncidents = useMemo(() => {
    return incidents.filter(i => i.status !== 'Résolu');
  }, [incidents]);

  const unresolvedPlumbingOrCritical = useMemo(() => {
    return activeIncidents.filter(i => i.severity === 'Critique' || i.severity === 'Élevée');
  }, [activeIncidents]);

  const budgetPercentage = useMemo(() => {
    return Math.round((totalSpent / annualBudget) * 100);
  }, [totalSpent, annualBudget]);

  // Group expenses by category for direct chart display
  const expensesByCategory = useMemo(() => {
    const categories: Record<string, { amount: number; color: string }> = {
      'Énergie': { amount: 0, color: 'bg-amber-500' },
      'Maintenance': { amount: 0, color: 'bg-emerald-500' },
      'Assurance': { amount: 0, color: 'bg-blue-500' },
      'Administration': { amount: 0, color: 'bg-purple-500' },
      'Eau': { amount: 0, color: 'bg-sky-500' },
      'Nettoyage': { amount: 0, color: 'bg-teal-500' },
      'Travaux': { amount: 0, color: 'bg-rose-500' },
    };

    expenses.forEach(exp => {
      const cat = exp.category;
      if (categories[cat]) {
        categories[cat].amount += exp.amount;
      }
    });

    const total = Object.values(categories).reduce((sum, c) => sum + c.amount, 0) || 1;
    
    return Object.entries(categories).map(([name, data]) => ({
      name,
      amount: data.amount,
      color: data.color,
      percentage: Math.round((data.amount / total) * 100)
    })).sort((a, b) => b.amount - a.amount);
  }, [expenses]);

  const userLots = useMemo(() => {
    return lots.filter(l => l.coOwnerId === currentUser.id);
  }, [lots, currentUser]);

  const userTotalTantiemes = useMemo(() => {
    return userLots.reduce((sum, l) => sum + l.tantiemes, 0);
  }, [userLots]);

  const nextMeeting = useMemo(() => {
    return meetings
      .filter(m => m.status === 'Planifiée')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];
  }, [meetings]);

  return (
    <div className="space-y-6" id="dashboard-container">
      {/* Dynamic Profile/Aero Header */}
      <div className="rounded-3xl bg-gradient-to-r from-indigo-950/85 via-slate-900/80 to-blue-900/85 backdrop-blur-xl border border-white/10 p-6 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 animate-fade-in" id="dashboard-hero">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase border border-emerald-500/30">
            Espace {currentRole}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            Bonjour, {currentUser.name}
          </h1>
          <p className="text-slate-300 text-sm max-w-xl">
            {currentRole === 'Syndic' 
              ? `Vous pilotez la gestion complète de la copropriété. ${activeIncidents.length} interventions actives et 1 AG de copropriété en préparation.`
              : `Bienvenue sur le portail numérique indépendant de la Résidence Les Pins Bleus. Vous possédez ${userLots.length} lot(s) (${userTotalTantiemes}/1000 tantièmes).`}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {currentRole === 'Syndic' ? (
            <>
              <button 
                onClick={onOpenAddExpense}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-2 cursor-pointer"
                id="btn-add-expense-dash"
              >
                + Enregistrer dépense
              </button>
              <button 
                onClick={() => onNavigate('assemblee')}
                className="bg-white/10 hover:bg-white/20 text-white text-sm font-medium px-4 py-2.5 rounded-xl border border-white/20 backdrop-blur-sm transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                id="btn-prep-ag"
              >
                Organiser l'AG <ArrowRight className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={onOpenReportIncident}
                className="bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all shadow-sm active:scale-95 flex items-center gap-2 cursor-pointer"
                id="btn-report-incident-dash"
              >
                <AlertTriangle className="w-4 h-4" /> Signaler une panne
              </button>
              <button 
                onClick={() => onNavigate('assemblee')}
                className="bg-white/10 hover:bg-white/20 text-white text-sm font-medium px-4 py-2.5 rounded-xl border border-white/20 backdrop-blur-sm transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                id="btn-view-votes"
              >
                Voter pour l'AG <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Critical Status Alerts */}
      {unresolvedPlumbingOrCritical.length > 0 && (
        <div className="bg-rose-50/70 backdrop-blur-md border border-rose-200/80 text-rose-950 rounded-2xl p-4 flex gap-3 items-start shadow-sm" id="dashboard-critical-alerts">
          <Flame className="w-6 h-6 text-rose-600 shrink-0 animate-pulse mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-sm">Une alerte critique requiert votre attention</h4>
            <ul className="text-xs text-rose-900/90 space-y-1 font-medium">
              {unresolvedPlumbingOrCritical.map(incident => (
                <li key={incident.id} className="flex items-center gap-2">
                  <span className="font-bold">{incident.title}</span> – status : 
                  <span className="bg-rose-200/80 text-rose-950 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold">{incident.status}</span> ({incident.location})
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Grid KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in" id="dashboard-kpis">
        <div className="glass-card p-5 rounded-3xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 font-bold">Trésorerie Disponible</p>
            <h3 className="text-2xl font-bold font-mono tracking-tight text-slate-900">{totalReserve.toLocaleString('fr-FR')} €</h3>
            <span className="text-[10px] text-emerald-700 font-bold bg-emerald-500/10 border border-emerald-500/15 px-2 py-0.5 rounded-md">Compte à flot</span>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-600">
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-3xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 font-bold">Absorption Budget</p>
            <h3 className="text-2xl font-bold font-mono tracking-tight text-slate-900">{budgetPercentage}%</h3>
            <div className="w-24 bg-slate-200/40 rounded-full h-1.5 mt-2">
              <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${budgetPercentage}%` }}></div>
            </div>
          </div>
          <div className="p-3 bg-amber-500/10 rounded-2xl text-amber-700">
            <Calculator className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-3xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 font-bold">Pannes en cours</p>
            <h3 className="text-2xl font-bold font-mono tracking-tight text-slate-900">{activeIncidents.length}</h3>
            <span className="text-[10px] text-rose-700 font-bold bg-rose-500/10 border border-rose-500/15 px-2 py-0.5 rounded-md">
              {activeIncidents.filter(i => i.severity === 'Critique').length} Urgents
            </span>
          </div>
          <div className="p-3 bg-rose-500/10 rounded-2xl text-rose-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-card p-5 rounded-3xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 font-bold">Copropriétaires</p>
            <h3 className="text-2xl font-bold font-mono tracking-tight text-slate-900">{coOwners.filter(c => c.role !== 'Syndic').length}</h3>
            <span className="text-[10px] text-indigo-700 font-bold bg-indigo-500/10 border border-indigo-500/15 px-2 py-0.5 rounded-md">14 lots au total</span>
          </div>
          <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-600">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Middle Grid - Finances and Meetings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns - Expense Analytics */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-2 space-y-6" id="dashboard-finances-panel">
          <div className="flex items-center justify-between pb-2 border-b border-white/40">
            <div className="space-y-1">
              <h3 className="font-bold text-slate-900 text-base">Répartition des charges courantes</h3>
              <p className="text-xs text-slate-500">Charges payées depuis le début de l'année ({totalSpent.toLocaleString()} € au total)</p>
            </div>
            <button 
              onClick={() => onNavigate('finances')}
              className="text-xs text-indigo-650 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer"
            >
              Détail Finances <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            {expensesByCategory.map(cat => (
              <div key={cat.name} className="space-y-2">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span className="flex items-center gap-2 font-semibold">
                    <span className={`w-2.5 h-2.5 rounded-full ${cat.color}`}></span>
                    {cat.name}
                  </span>
                  <span className="font-mono text-slate-900 font-bold">
                    {cat.amount.toLocaleString('fr-FR')} € ({cat.percentage}%)
                  </span>
                </div>
                {/* Visual Custom Progress Bar */}
                <div className="w-full bg-slate-200/50 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${cat.color}`} 
                    style={{ width: `${cat.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column - Upcoming Meeting / Announcements */}
        <div className="space-y-6 lg:col-span-1">
          {/* Next Assembly */}
          <div className="glass-card rounded-3xl p-6 space-y-4" id="dashboard-ag-widget">
            <div className="flex items-center gap-2 text-indigo-700 bg-indigo-500/10 border border-indigo-500/15 px-3 py-1 rounded-full text-xs font-bold w-fit">
              <Clock className="w-3.5 h-3.5" /> Prochaine AG
            </div>
            
            {nextMeeting ? (
              <div className="space-y-3">
                <h4 className="font-bold text-slate-950 text-base leading-tight">
                  {nextMeeting.title}
                </h4>
                <div className="space-y-2 text-xs text-slate-650 font-bold">
                  <p className="flex items-center gap-2">
                    <span className="text-slate-450 font-medium">Date:</span> 
                    <span className="text-slate-950 font-mono">
                      {new Date(nextMeeting.date).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="text-slate-450 font-medium">Heure:</span> 
                    <span className="text-slate-950 font-mono">{nextMeeting.time}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="text-slate-450 font-medium">Lieu:</span> 
                    <span className="text-slate-950 truncate max-w-[200px]">{nextMeeting.location}</span>
                  </p>
                </div>
                <div className="glass-subcard p-3.5 rounded-2xl border border-white/20 text-xs text-indigo-950">
                  <p className="font-extrabold text-indigo-900 mb-1">Résolutions à voter :</p>
                  <ul className="list-disc list-inside space-y-1 text-slate-700 font-semibold">
                    {nextMeeting.resolutions.map(res => (
                      <li key={res.id} className="truncate max-w-full text-[11px]">{res.title}</li>
                    ))}
                  </ul>
                </div>
                <button 
                  onClick={() => onNavigate('assemblee')}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 shadow-lg shadow-indigo-100"
                >
                  Ouvrir l'AG & Voter
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Aucune assemblée générale planifiée.</p>
            )}
          </div>

          {/* Quick Notice Card */}
          <div className="glass-card rounded-3xl border-emerald-500/20 bg-emerald-50/50 p-5 space-y-3">
            <h4 className="font-bold text-emerald-950 text-sm flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-700 font-bold" />
              État de la Copropriété
            </h4>
            <p className="text-xs text-emerald-900/80 leading-relaxed font-semibold">
              Aucun impayé majeur de charges ce trimestre. La maintenance des espaces verts a été effectuée. Le conseil syndical surveille les devis de la cage d'ascenseur A.
            </p>
            <button 
              onClick={() => onNavigate('documents')}
              className="text-xs text-emerald-800 hover:text-emerald-950 font-extrabold flex items-center gap-1 cursor-pointer"
            >
              Consulter le panneau d'affichage <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bulletins Feed / Latest Announcements */}
      <div className="glass-card rounded-3xl p-6 space-y-4" id="dashboard-notices-feed">
        <h3 className="font-bold text-slate-900 text-base">Annonces récentes & Communiqués</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {announcements.slice(0, 2).map((ann) => (
            <div key={ann.id} className="glass-subcard hover:bg-white/50 p-4 rounded-2xl transition-all flex flex-col justify-between gap-3 shadow-xs">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    ann.category === 'Alerte' ? 'bg-rose-100/80 text-rose-800' :
                    ann.category === 'Travaux' ? 'bg-amber-100/80 text-amber-800' :
                    'bg-slate-200/80 text-slate-800'
                  }`}>
                    {ann.category}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono font-bold">{ann.date}</span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm">{ann.title}</h4>
                <p className="text-xs text-slate-650 line-clamp-3 leading-relaxed font-semibold">
                  {ann.content}
                </p>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-white/40">
                <span className="text-[10px] text-slate-500 font-bold">{ann.authorName} ({ann.authorRole})</span>
                <button 
                  onClick={() => onNavigate('documents')}
                  className="text-[10px] text-indigo-700 font-black hover:underline cursor-pointer"
                >
                  Lire tout
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
