import React, { useState, useMemo } from 'react';
import { 
  DollarSign, 
  Euro, 
  TrendingUp, 
  TrendingDown, 
  ArrowRight,
  Info, 
  Send, 
  Download, 
  UserCheck, 
  AlertCircle,
  Clock,
  Briefcase,
  FileSpreadsheet,
  Layers,
  Calculator,
  Mail,
  CheckCircle
} from 'lucide-react';
import { Expense, CoOwner, Lot } from '../types';

interface FinancesProps {
  currentRole: 'Copropriétaire' | 'Conseil Syndical' | 'Syndic';
  currentUser: CoOwner;
  coOwners: CoOwner[];
  lots: Lot[];
  expenses: Expense[];
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
}

export default function Finances({
  currentRole,
  currentUser,
  coOwners,
  lots,
  expenses,
  onAddExpense
}: FinancesProps) {
  const [expenseFilter, setExpenseFilter] = useState<'Tous' | 'Payé' | 'En attente' | 'Approuvé'>('Tous');
  const [expenseCategory, setExpenseCategory] = useState<string>('Tous');

  // Multi-tabs
  const [activeSubTab, setActiveSubTab] = useState<'ledger' | 'calls' | 'unpaid'>('ledger');

  // Core Math for budgeting
  const annualBudget = 22000;
  const reserveFund = 18450;
  
  const totalPaidExpenses = useMemo(() => {
    return expenses
      .filter(e => e.status === 'Payé')
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);
  
  const pendingApprovalExpenses = useMemo(() => {
    return expenses
      .filter(e => e.status === 'En attente')
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  // Filtered Expense list
  const filteredExpensesList = useMemo(() => {
    return expenses.filter(e => {
      const matchStatus = expenseFilter === 'Tous' || e.status === expenseFilter;
      const matchCategory = expenseCategory === 'Tous' || e.category === expenseCategory;
      return matchStatus && matchCategory;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, expenseFilter, expenseCategory]);

  // Simulate co-ownership fee payments status (charges)
  const coOwnershipChargesStatus = useMemo(() => {
    // Generate some structured quarterly charge state for 2026 based on co-owner lots tantiemes
    // Let's assume total quarterly budget is 5500 € (22000 € annual / 4 quarters)
    // Co-owner share = 5500 * tantiemes / 1000
    const quarterlyBudget = 5500;
    
    return coOwners.map(co => {
      const ownLots = lots.filter(l => l.coOwnerId === co.id);
      const totalTantiemes = ownLots.reduce((sum, l) => sum + l.tantiemes, 0);
      const quarterlyAmount = quarterlyBudget * (totalTantiemes / 1000);
      
      // Give them realistic status
      let unpaidAmount = 0;
      let status: 'À jour' | 'Partiel' | 'Retard' = 'À jour';
      let lastPaymentDate = '2026-04-10';

      if (co.id === 'co-1') {
        unpaidAmount = 0; // Jean-Pierre Dubois: fully paid
      } else if (co.id === 'co-3') {
        unpaidAmount = Math.round(quarterlyAmount); // Thomas Garcia: missed T2 call!
        status = 'Retard';
        lastPaymentDate = '2026-01-12';
      } else if (co.id === 'co-5') {
        unpaidAmount = 350; // Marc-Antoine de Rochefort: partial payment
        status = 'Partiel';
        lastPaymentDate = '2026-05-02';
      }

      return {
        coOwnerId: co.id,
        coOwnerName: co.name,
        role: co.role,
        tantiemes: totalTantiemes,
        quarterlyShare: Math.round(quarterlyAmount),
        unpaidAmount,
        status,
        lastPaymentDate
      };
    }).filter(c => c.tantiemes > 0); // exclude non-property owners like syndic if present
  }, [coOwners, lots]);

  // Calculator State
  const [calcTotalSum, setCalcTotalSum] = useState<number>(10000); // 10,000 € default for work project
  const [calcSelectedOwner, setCalcSelectedOwner] = useState<string>(coOwners[0]?.id || '');
  
  const calcOwnerData = useMemo(() => {
    const owner = coOwners.find(o => o.id === calcSelectedOwner);
    if (!owner) return null;
    const ownLots = lots.filter(l => l.coOwnerId === owner.id);
    const tantiemes = ownLots.reduce((sum, l) => sum + l.tantiemes, 0);
    const shareAmount = Math.round(calcTotalSum * (tantiemes / 1000));
    return {
      owner,
      tantiemes,
      lotsCount: ownLots.length,
      shareAmount
    };
  }, [calcSelectedOwner, calcTotalSum, coOwners, lots]);

  // Form State for Expense creation
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [newExpTitle, setNewExpTitle] = useState('');
  const [newExpAmount, setNewExpAmount] = useState<number>(0);
  const [newExpCategory, setNewExpCategory] = useState<'Énergie' | 'Maintenance' | 'Assurance' | 'Administration' | 'Travaux' | 'Eau' | 'Nettoyage'>('Maintenance');
  const [newExpDate, setNewExpDate] = useState(new Date().toISOString().substring(0, 10));
  const [newExpStatus, setNewExpStatus] = useState<'Payé' | 'En attente' | 'Approuvé'>('En attente');
  const [newExpInvoice, setNewExpInvoice] = useState('');

  const submitExpenseForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpTitle || newExpAmount <= 0) return;

    onAddExpense({
      title: newExpTitle,
      amount: Number(newExpAmount),
      category: newExpCategory,
      date: newExpDate,
      status: newExpStatus,
      invoiceRef: newExpInvoice || `FAC-2026-${Math.floor(Math.random() * 900) + 100}`
    });

    // Resetting fields
    setNewExpTitle('');
    setNewExpAmount(0);
    setNewExpCategory('Maintenance');
    setNewExpStatus('En attente');
    setNewExpInvoice('');
    setShowAddExpense(false);
  };

  // Reminder State handler
  const [modalMailDraft, setModalMailDraft] = useState<any>(null);

  const triggerReminderNotification = (target: any) => {
    const defaultDraft = {
      to: target.coOwnerName,
      email: coOwners.find(co => co.id === target.coOwnerId)?.email || '',
      subject: `Relance solde débiteur - Résidence Les Pins Bleus`,
      body: `Bonjour ${target.coOwnerName},\n\nSauf erreur de notre part, le compte de votre lot présente un retard de paiement concernant l'appel de charges de copropriété pour un montant total de ${target.unpaidAmount} €.\n\nNous vous demandons de bien vouloir régulariser cette somme par virement bancaire sous huitaine.\n\nCordialement,\nLe Cabinet Lemans & Associés\nSyndic de votre résidence.`
    };
    setModalMailDraft(defaultDraft);
  };

  const [notificationSentSuccess, setNotificationSentSuccess] = useState(false);
  const handleSendReminder = () => {
    setNotificationSentSuccess(true);
    setTimeout(() => {
      setNotificationSentSuccess(false);
      setModalMailDraft(null);
    }, 2000);
  };

  return (
    <div className="space-y-6" id="finances-module-container">
      {/* Visual top finances board */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/30 pb-4 animate-fade-in" id="finances-header">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Finances & Planification</h2>
          <p className="text-xs text-slate-500 font-semibold text-slate-650">Comptabilité analytique de la copropriété et suivi des budgets de l'immeuble</p>
        </div>

        {/* Action button */}
        {currentRole === 'Syndic' && (
          <button
            onClick={() => setShowAddExpense(true)}
            className="cursor-pointer bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold px-4.5 py-2.5 rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-indigo-150"
          >
            + Enregistrer facture/dépense
          </button>
        )}
      </div>

      {/* Overview financial widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="finances-kpis">
        <div className="bg-gradient-to-br from-emerald-950/80 to-slate-900/80 backdrop-blur-md border border-emerald-500/35 text-white p-5 rounded-3xl shadow-lg space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-emerald-300">Trésorerie Actuelle</span>
            <Euro className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-bold font-mono tracking-tight text-white">{reserveFund.toLocaleString()} €</h3>
            <p className="text-[10px] text-emerald-250/90 font-semibold">Fonds de réserve & comptes de dépôt collecteurs</p>
          </div>
        </div>

        <div className="glass-card p-5 rounded-3xl shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-white/30">
            <span className="text-xs text-slate-500 font-bold uppercase">Budget Consommé (T1-T2)</span>
            <TrendingUp className="w-5 h-5 text-amber-500 bg-amber-50 p-1 rounded-md" />
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-bold font-mono text-slate-900">{totalPaidExpenses.toLocaleString()} €</h3>
            <p className="text-[10px] text-slate-500 font-black tracking-wider">Sur {annualBudget.toLocaleString()} € budgétés</p>
          </div>
        </div>

        <div className="glass-card p-5 rounded-3xl shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-white/30">
            <span className="text-xs text-slate-500 font-bold uppercase">Factures en attente</span>
            <TrendingDown className="w-5 h-5 text-rose-500 bg-rose-50 p-1 rounded-md" />
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-bold font-mono text-slate-900">{pendingApprovalExpenses.toLocaleString()} €</h3>
            <span className="text-[10px] text-rose-700 bg-rose-100/60 border border-rose-250/50 px-2 py-0.5 rounded font-extrabold">Devis & travaux programmés</span>
          </div>
        </div>
      </div>

      {/* Selector sub tabs */}
      <div className="flex border-b border-white/30 gap-6 text-xs font-bold leading-none select-none">
        <button 
          onClick={() => setActiveSubTab('ledger')}
          className={`cursor-pointer pb-3 translate-y-[1px] transition-all flex items-center gap-2 ${
            activeSubTab === 'ledger' ? 'border-b-2 border-indigo-600 text-indigo-950 font-black' : 'text-slate-400 hover:text-indigo-900'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" /> Grand Livre des Charges
        </button>
        <button 
          onClick={() => setActiveSubTab('calls')}
          className={`cursor-pointer pb-3 translate-y-[1px] transition-all flex items-center gap-2 ${
            activeSubTab === 'calls' ? 'border-b-2 border-indigo-600 text-indigo-950 font-black' : 'text-slate-400 hover:text-indigo-900'
          }`}
        >
          <Calculator className="w-4 h-4" /> Simulateur d'Appel Prorata
        </button>
        <button 
          onClick={() => setActiveSubTab('unpaid')}
          className={`cursor-pointer pb-3 translate-y-[1px] transition-all flex items-center gap-2 ${
            activeSubTab === 'unpaid' ? 'border-b-2 border-indigo-600 text-indigo-950 font-black' : 'text-slate-400 hover:text-indigo-900'
          }`}
        >
          <Mail className="w-4 h-4" /> Suivi de Paiement & Impayés
        </button>
      </div>

      {/* SUB-TAB CONTENTS */}
      {activeSubTab === 'ledger' && (
        <div className="space-y-4" id="ledger-pane">
          {/* Internal filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white/40 p-3.5 rounded-2xl border border-white/50 shadow-xs backdrop-blur-sm animate-fade-in">
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <button 
                onClick={() => setExpenseFilter('Tous')}
                className={`cursor-pointer px-3.5 py-2 rounded-xl transition-all ${
                  expenseFilter === 'Tous' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white/40 text-slate-750 hover:bg-white/70 border border-white/40'
                }`}
              >
                Tous les états
              </button>
              <button 
                onClick={() => setExpenseFilter('Payé')}
                className={`cursor-pointer px-3.5 py-2 rounded-xl transition-all ${
                  expenseFilter === 'Payé' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white/40 text-slate-750 hover:bg-white/70 border border-white/40'
                }`}
              >
                Payés
              </button>
              <button 
                onClick={() => setExpenseFilter('En attente')}
                className={`cursor-pointer px-3.5 py-2 rounded-xl transition-all ${
                  expenseFilter === 'En attente' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white/40 text-slate-750 hover:bg-white/70 border border-white/40'
                }`}
              >
                En attente
              </button>
            </div>

            <div className="text-xs font-bold flex items-center gap-2">
              <span className="text-indigo-900 font-extrabold uppercase text-[10px]">Catégorie :</span>
              <select
                value={expenseCategory}
                onChange={(e) => setExpenseCategory(e.target.value)}
                className="bg-white/50 px-3 py-1.5 rounded-xl border border-white/40 text-xs font-bold outline-none cursor-pointer"
              >
                <option value="Tous">Toutes catégories</option>
                <option value="Énergie">Énergie</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Assurance">Assurance</option>
                <option value="Eau">Eau</option>
                <option value="Nettoyage">Nettoyage</option>
                <option value="Travaux">Travaux</option>
              </select>
            </div>
          </div>

          {/* Table list of expenses */}
          <div className="glass-card rounded-3xl overflow-hidden shadow-sm animate-fade-in">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-indigo-600/10 border-b border-white/40 text-[10px] text-slate-700 font-bold tracking-wider uppercase">
                    <th className="px-5 py-3">Réf / Date</th>
                    <th className="px-5 py-3">Intitulé de l'écriture</th>
                    <th className="px-5 py-3">Catégorie</th>
                    <th className="px-5 py-3 text-right">Montant</th>
                    <th className="px-5 py-3 text-center">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/30 text-xs font-semibold text-slate-700">
                  {filteredExpensesList.length > 0 ? (
                    filteredExpensesList.map((exp) => (
                      <tr key={exp.id} className="hover:bg-white/40 transition-all">
                        <td className="px-5 py-4 space-y-0.5">
                          <p className="font-mono font-bold text-slate-900 text-[10px]">{exp.invoiceRef}</p>
                          <p className="text-[10px] text-slate-400 font-semibold">{exp.date}</p>
                        </td>
                        <td className="px-5 py-4 font-bold text-slate-950">
                          {exp.title}
                        </td>
                        <td className="px-5 py-4">
                          <span className="bg-indigo-50/80 text-indigo-850 text-[10px] font-bold px-2.5 py-0.8 rounded-full border border-indigo-200">
                            {exp.category}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right font-mono font-black text-indigo-950 text-sm">
                          {exp.amount.toLocaleString('fr-FR')} €
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className={`inline-block px-2.5 py-0.5 text-[9px] font-extrabold rounded-md uppercase ${
                            exp.status === 'Payé' ? 'bg-emerald-100 text-emerald-800' :
                            exp.status === 'Approuvé' ? 'bg-indigo-100 text-indigo-800' :
                            'bg-amber-100 text-amber-800 animate-pulse'
                          }`}>
                            {exp.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-slate-400">
                        Aucune transaction ne répond aux critères.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'calls' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in" id="calls-calculator-pane">
          {/* Interactive Calculator inputs */}
          <div className="glass-card p-5 rounded-3xl space-y-4">
            <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5 pb-2 border-b border-white/30">
              <Calculator className="w-4 h-4 text-indigo-700" /> Paramétrer la simulation
            </h4>

            <div className="space-y-4 text-xs font-semibold text-slate-700">
              <div className="space-y-1.5">
                <label className="block text-slate-700 font-bold">Budget global estimé (€)</label>
                <div className="relative">
                  <input
                    type="number"
                    value={calcTotalSum}
                    min={100}
                    step={100}
                    onChange={(e) => setCalcTotalSum(Number(e.target.value))}
                    className="w-full p-2.5 glass-input rounded-xl text-slate-900 font-mono font-black pl-8 focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
                  />
                  <Euro className="w-4 h-4 text-indigo-800 absolute left-2.5 top-1/2 -translate-y-1/2 font-bold" />
                </div>
                <p className="text-[10px] text-slate-500 font-medium">Exemple: Ravalement (18000€), Toiture (6000€) ou cage d'escalier (3000€)</p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-slate-700 font-bold">Copropriétaire à simuler</label>
                <select
                  value={calcSelectedOwner}
                  onChange={(e) => setCalcSelectedOwner(e.target.value)}
                  className="w-full p-2.5 glass-input rounded-xl cursor-pointer font-bold text-xs"
                >
                  <option value="">Sélectionner</option>
                  {coOwners.map(co => (
                    <option key={co.id} value={co.id}>{co.name} ({co.role})</option>
                  ))}
                </select>
              </div>

              <div className="bg-indigo-50/50 backdrop-blur-xs p-4 border border-indigo-200/50 rounded-2xl space-y-2 text-indigo-950/90 leading-relaxed font-bold">
                <div className="flex gap-2.5 items-start">
                  <Info className="w-4 h-4 shrink-0 text-indigo-750 mt-0.5 font-bold" />
                  <p className="text-[10px]">
                    Loi Alur & Prorata : En copropriété, les charges de travaux votés en assemblée générale sont réparties au prorata des tantièmes indiqués dans le règlement de copropriété.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Results Template Preview resembling legal call for funds */}
          <div className="glass-card bg-indigo-50/30 p-6 border border-white/50 rounded-3xl space-y-5" id="calls-preview-paper">
            {calcOwnerData ? (
              <div className="space-y-4">
                <div className="flex justify-between items-start pb-3 border-b border-indigo-200/50">
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-black uppercase text-indigo-955 tracking-wider">Résidence Les Pins Bleus</p>
                    <p className="text-[9px] text-slate-500 font-bold font-mono">06300 Nice • Nice-Ouest</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-lg font-black uppercase tracking-wider">Aperçu Appel de fonds</p>
                    <p className="text-[8px] text-slate-400 font-bold font-mono">Généré le {new Date().toLocaleDateString('fr-FR')}</p>
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <p className="text-[9px] text-slate-500 uppercase font-black">Destinataire :</p>
                  <p className="font-extrabold text-slate-950 text-sm">{calcOwnerData.owner.name}</p>
                  <p className="text-slate-600 truncate text-[11px] font-semibold">{calcOwnerData.owner.email}</p>
                </div>

                <div className="glass-subcard p-4 border border-white/50 rounded-2xl space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                    <p className="font-bold">Lots associés :</p>
                    <p className="text-right font-black text-slate-900">{calcOwnerData.lotsCount} lot(s)</p>
                    
                    <p className="font-bold">Quotepart tantième :</p>
                    <p className="text-right font-black text-slate-900 font-mono">{calcOwnerData.tantiemes} / 1000</p>
                    
                    <p className="font-bold">Assiette globale simulée :</p>
                    <p className="text-right font-black text-slate-900 font-mono">{calcTotalSum.toLocaleString()} €</p>
                  </div>

                  <div className="pt-2.5 border-t border-white/30 flex justify-between items-center text-sm">
                    <span className="font-black text-indigo-950">Quote-part due :</span>
                    <span className="font-mono font-black text-rose-650 text-xl">
                      {calcOwnerData.shareAmount.toLocaleString()} €
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-indigo-100/40 border border-indigo-200/50 rounded-2xl flex items-start gap-2.5 text-xs text-indigo-950 font-semibold">
                  <UserCheck className="w-4 h-4 shrink-0 text-indigo-700 mt-0.5" />
                  <div>
                    <span className="font-black">Facteur trimestriel :</span>
                    <p className="text-[10px] text-slate-650 leading-normal font-medium mt-0.5">
                      Si cette somme est étalée sur les 4 appels périodiques standard, la hausse sera de <span className="font-black font-mono text-indigo-950 text-sm">{Math.round(calcOwnerData.shareAmount / 4)} € / trimestre</span>.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col justify-center items-center text-slate-400 py-16 space-y-1 bg-white/10 rounded-2xl border border-dashed border-white/40">
                <Calculator className="w-8 h-8 text-indigo-600/60" />
                <p className="text-xs font-bold text-slate-500">Sélectionnez un membre pour voir sa quote-part travaux.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'unpaid' && (
        <div className="space-y-4" id="payments-pane">
          <div className="bg-amber-100/55 backdrop-blur-md rounded-2xl p-4 border border-amber-300/60 flex gap-2.5 text-xs text-amber-950 font-semibold animate-fade-in">
            <AlertCircle className="w-5 h-5 shrink-0 text-amber-700 mt-0.5 font-bold" />
            <div>
              <p className="font-black">Rappel trimestriel des charges courantes (T2 2026)</p>
              <p className="text-[11px] leading-relaxed text-amber-900/90 font-medium">
                Les appels de T2 ont été envoyés le 1er Mai. Deux copropriétaires font l'objet d'un suivi particulier pour régularisation de compte. Le conseil syndical reçoit notification de relance.
              </p>
            </div>
          </div>

          <div className="glass-card rounded-3xl overflow-hidden shadow-sm animate-fade-in">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-indigo-600/10 border-b border-white/40 text-[10px] text-slate-700 font-bold tracking-wider uppercase">
                    <th className="px-5 py-3">Copropriétaire</th>
                    <th className="px-5 py-3">Tantièmes</th>
                    <th className="px-5 py-3">Part standard (€)</th>
                    <th className="px-5 py-3">Solde débiteur restant</th>
                    <th className="px-5 py-3">État compte</th>
                    <th className="px-5 py-3 text-center">Action relance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/30 text-xs font-semibold text-slate-705">
                  {coOwnershipChargesStatus.map((statusItem) => (
                    <tr key={statusItem.coOwnerId} className="hover:bg-white/40 transition-colors">
                      <td className="px-5 py-4 font-bold text-slate-950">
                        {statusItem.coOwnerName}
                      </td>
                      <td className="px-5 py-4 font-mono font-bold text-indigo-950">
                        {statusItem.tantiemes} / 1000
                      </td>
                      <td className="px-5 py-4 font-mono text-slate-700 font-bold">
                        {statusItem.quarterlyShare} €
                      </td>
                      <td className="px-5 py-4 font-mono font-black">
                        {statusItem.unpaidAmount > 0 ? (
                          <span className="text-rose-650 font-bold">{statusItem.unpaidAmount} €</span>
                        ) : (
                          <span className="text-slate-400 font-normal">0 €</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-extrabold rounded-full ${
                          statusItem.status === 'À jour' ? 'bg-emerald-100 text-emerald-800' :
                          statusItem.status === 'Partiel' ? 'bg-amber-100 text-amber-800' :
                          'bg-rose-100 text-rose-800 animate-pulse border border-rose-200'
                        }`}>
                          {statusItem.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        {statusItem.unpaidAmount > 0 ? (
                          currentRole === 'Syndic' ? (
                            <button
                              onClick={() => triggerReminderNotification(statusItem)}
                              className="cursor-pointer bg-indigo-600 hover:bg-indigo-500 text-[10px] text-white font-extrabold px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 mx-auto shadow-md shadow-indigo-150"
                            >
                              <Mail className="w-3.5 h-3.5" /> Relancer
                            </button>
                          ) : (
                            <span className="text-slate-400 italic text-[11px] font-medium">Syndic requis</span>
                          )
                        ) : (
                          <span className="text-emerald-600 font-bold flex items-center justify-center gap-1 text-[11px]">
                            <CheckCircle className="w-3.5 h-3.5" /> À jour
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}


      {/* Modal - Send Reminder Mail */}
      {modalMailDraft && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="glass-card rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-white/60 space-y-4 animate-fade-in text-slate-950">
            <div className="flex justify-between items-center pb-2 border-b border-white/30">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Mail className="w-5 h-5 text-indigo-700" /> Préparer l'envoi de relance
              </h3>
              <button 
                onClick={() => setModalMailDraft(null)}
                className="cursor-pointer text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            {notificationSentSuccess ? (
              <div className="py-12 flex flex-col justify-center items-center text-center space-y-3">
                <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 border border-emerald-100">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-900">Relance expédiée</h4>
                  <p className="text-xs text-slate-500 font-bold">La mise en demeure a été envoyée par courriel à {modalMailDraft.to}.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs font-semibold text-slate-700">
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-bold">Destinataire</label>
                  <input
                    type="text"
                    disabled
                    value={`${modalMailDraft.to} (${modalMailDraft.email})`}
                    className="w-full p-2.5 bg-white/40 border border-white/30 rounded-xl font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-bold">Sujet du courriel</label>
                  <input
                    type="text"
                    value={modalMailDraft.subject}
                    onChange={(e) => setModalMailDraft({ ...modalMailDraft, subject: e.target.value })}
                    className="w-full p-2.5 glass-input rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/40 font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-bold">Contenu du message</label>
                  <textarea
                    rows={8}
                    value={modalMailDraft.body}
                    onChange={(e) => setModalMailDraft({ ...modalMailDraft, body: e.target.value })}
                    className="w-full p-2.5 glass-input rounded-xl font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
                  />
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    onClick={() => setModalMailDraft(null)}
                    className="cursor-pointer flex-1 bg-white/40 hover:bg-white/65 text-slate-800 py-2.5 rounded-xl font-bold border border-white/40 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleSendReminder}
                    className="cursor-pointer flex-1 bg-emerald-650 hover:bg-emerald-600 text-white py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-150"
                  >
                    <Send className="w-4 h-4" /> Envoyer la relance
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}


      {/* Modal - Add Expense */}
      {showAddExpense && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="glass-card rounded-3xl max-w-md w-full p-6 shadow-2xl border border-white/60 space-y-4 text-slate-950">
            <div className="flex justify-between items-center pb-2 border-b border-white/30">
              <h3 className="text-base font-bold text-slate-900">Enregistrer une dépense ou facture</h3>
              <button 
                onClick={() => setShowAddExpense(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={submitExpenseForm} className="space-y-4 text-xs font-semibold text-slate-700">
              <div className="space-y-1.5">
                <label className="block text-slate-700 font-bold">Libellé de l'écriture</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Entretien Ascenseur Bâtiment A - Juin"
                  value={newExpTitle}
                  onChange={(e) => setNewExpTitle(e.target.value)}
                  className="w-full p-2.5 glass-input rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-bold">Montant TTC (€)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newExpAmount || ''}
                    onChange={(e) => setNewExpAmount(Number(e.target.value))}
                    className="w-full p-2.5 glass-input rounded-xl font-mono font-black"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-bold">Catégorie</label>
                  <select
                    value={newExpCategory}
                    onChange={(e) => setNewExpCategory(e.target.value as any)}
                    className="w-full p-2.5 glass-input rounded-xl cursor-pointer text-xs font-bold"
                  >
                    <option value="Énergie">Énergie</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Assurance">Assurance</option>
                    <option value="Administration">Administration</option>
                    <option value="Eau">Eau</option>
                    <option value="Nettoyage">Nettoyage</option>
                    <option value="Travaux">Travaux</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-bold">Date d'effet</label>
                  <input
                    type="date"
                    required
                    value={newExpDate}
                    onChange={(e) => setNewExpDate(e.target.value)}
                    className="w-full p-2.5 glass-input rounded-xl text-xs font-bold"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-bold">Statut comptable</label>
                  <select
                    value={newExpStatus}
                    onChange={(e) => setNewExpStatus(e.target.value as any)}
                    className="w-full p-2.5 glass-input rounded-xl cursor-pointer text-xs font-bold"
                  >
                    <option value="Payé">Payé (Inscrit au débit)</option>
                    <option value="En attente">En attente (Provision)</option>
                    <option value="Approuvé">Approuvé pour virement</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-slate-700 font-bold">Référence facture ou Devis (Optionnel)</label>
                <input
                  type="text"
                  placeholder="FAC-2026-089"
                  value={newExpInvoice}
                  onChange={(e) => setNewExpInvoice(e.target.value)}
                  className="w-full p-2.5 glass-input rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
                />
              </div>

              <div className="flex gap-2.5 pt-4 animate-fade-in">
                <button
                  type="button"
                  onClick={() => setShowAddExpense(false)}
                  className="flex-1 bg-white/40 hover:bg-white/65 text-slate-800 py-2.5 rounded-xl font-bold border border-white/40 cursor-pointer shadow-xs transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-bold cursor-pointer shadow-md shadow-indigo-150"
                >
                  Valider l'écriture
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
