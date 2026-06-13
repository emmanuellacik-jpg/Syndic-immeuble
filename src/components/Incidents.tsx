import React, { useState, useMemo } from 'react';
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Wrench, 
  ChevronRight, 
  User, 
  FileText, 
  MessageSquare, 
  Send, 
  Settings,
  HelpCircle,
  ShieldAlert,
  Sliders,
  DollarSign,
  Plus
} from 'lucide-react';
import { Incident, CoOwner, Comment } from '../types';

interface IncidentsProps {
  currentRole: 'Copropriétaire' | 'Conseil Syndical' | 'Syndic';
  currentUser: CoOwner;
  coOwners: CoOwner[];
  incidents: Incident[];
  onReportIncident: (incident: Omit<Incident, 'id' | 'dateCreated' | 'comments'>) => void;
  onUpdateIncidentStatus: (id: string, status: Incident['status'], contractorName?: string, contractorQuote?: number) => void;
  onAddComment: (incidentId: string, content: string) => void;
}

export default function Incidents({
  currentRole,
  currentUser,
  coOwners,
  incidents,
  onReportIncident,
  onUpdateIncidentStatus,
  onAddComment
}: IncidentsProps) {
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(incidents[0]?.id || null);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [severityFilter, setSeverityFilter] = useState<string>('All');
  
  // New incident form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<Incident['category']>('Plomberie');
  const [newSeverity, setNewSeverity] = useState<Incident['severity']>('Moyenne');
  const [newLocation, setNewLocation] = useState('');

  // Comment state
  const [commentText, setCommentText] = useState('');

  // Admin/Syndic update states
  const [newContractorName, setNewContractorName] = useState('');
  const [newContractorPrice, setNewContractorPrice] = useState<number>(0);

  const selectedIncident = useMemo(() => {
    return incidents.find(i => i.id === selectedIncidentId);
  }, [incidents, selectedIncidentId]);

  const filteredIncidents = useMemo(() => {
    return incidents.filter(i => {
      const matchStatus = statusFilter === 'All' || i.status === statusFilter;
      const matchSeverity = severityFilter === 'All' || i.severity === severityFilter;
      return matchStatus && matchSeverity;
    }).sort((a, b) => b.status === 'Résolu' ? -1 : 1); // open ones first
  }, [incidents, statusFilter, severityFilter]);

  const handleReportForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDesc || !newLocation) return;

    onReportIncident({
      title: newTitle,
      description: newDesc,
      reporterId: currentUser.id,
      category: newCategory,
      severity: newSeverity,
      location: newLocation,
      status: 'Signalé'
    });

    // Resetting
    setNewTitle('');
    setNewDesc('');
    setNewLocation('');
    setNewCategory('Plomberie');
    setNewSeverity('Moyenne');
    setShowAddModal(false);
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !selectedIncidentId) return;

    onAddComment(selectedIncidentId, commentText);
    setCommentText('');
  };

  const handleApproveQuote = (incident: Incident) => {
    if (!incident.contractorName || !incident.contractorQuote) return;
    // Approving transitions to 'Planifié' (Scheduled)
    onUpdateIncidentStatus(incident.id, 'Planifié');
  };

  const submitContractorDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncidentId || !newContractorName || newContractorPrice <= 0) return;

    onUpdateIncidentStatus(
      selectedIncidentId, 
      'Devis reçu', 
      newContractorName, 
      newContractorPrice
    );

    setNewContractorName('');
    setNewContractorPrice(0);
  };

  const getStatusBadgeClass = (status: Incident['status']) => {
    switch (status) {
      case 'Signalé': return 'bg-blue-100 text-blue-800';
      case 'Diagnostic': return 'bg-amber-100 text-amber-800';
      case 'Devis reçu': return 'bg-purple-100 text-purple-800 border border-purple-200';
      case 'Planifié': return 'bg-teal-100 text-teal-800';
      case 'En cours': return 'bg-orange-100 text-orange-800 animate-pulse';
      case 'Résolu': return 'bg-emerald-100 text-emerald-850';
    }
  };

  const getSeverityBadgeClass = (severity: Incident['severity']) => {
    switch (severity) {
      case 'Basse': return 'text-slate-600 bg-slate-100';
      case 'Moyenne': return 'text-amber-850 bg-amber-50';
      case 'Élevée': return 'text-orange-900 bg-orange-100';
      case 'Critique': return 'text-rose-950 bg-rose-100 border border-rose-300';
    }
  };

  return (
    <div className="space-y-6" id="incidents-module-container">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Suivi des Incidents & Interventions</h2>
          <p className="text-xs text-slate-500">Carnet d'entretien technique collectif et dépannage d'urgence en direct</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="cursor-pointer bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4.5 py-2.5 rounded-xl transition-all shadow-xs flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Signaler un incident
        </button>
      </div>

      {/* Main split dashboard view */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Filter & Incident Sidebar List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-200 p-2 rounded-lg text-xs font-bold grow outline-none cursor-pointer"
            >
              <option value="All">Tous les statuts</option>
              <option value="Signalé">Signalé</option>
              <option value="Diagnostic">Diagnostic</option>
              <option value="Devis reçu">Devis reçus</option>
              <option value="Planifié">Planifiés</option>
              <option value="En cours">En cours de réparation</option>
              <option value="Résolu">Résolus</option>
            </select>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-white border border-slate-200 p-2 rounded-lg text-xs font-bold grow outline-none cursor-pointer"
            >
              <option value="All">Toutes gravités</option>
              <option value="Basse">Basse</option>
              <option value="Moyenne">Moyenne</option>
              <option value="Élevée">Élevée</option>
              <option value="Critique">Critique / Urgency</option>
            </select>
          </div>

          <div className="space-y-2.5 overflow-y-auto max-h-[500px] pr-1" id="incidents-sidebar-list">
            {filteredIncidents.length > 0 ? (
              filteredIncidents.map((inc) => (
                <div
                  key={inc.id}
                  onClick={() => setSelectedIncidentId(inc.id)}
                  className={`cursor-pointer p-4 rounded-xl border transition-all text-left space-y-2 ${
                    selectedIncidentId === inc.id 
                      ? 'bg-slate-900 border-slate-900 text-white shadow-md' 
                      : 'bg-white hover:bg-slate-50 border-slate-150 text-slate-800 shadow-xs'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded uppercase ${
                      selectedIncidentId === inc.id ? 'bg-white/15 text-white' : getStatusBadgeClass(inc.status)
                    }`}>
                      {inc.status}
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                      selectedIncidentId === inc.id ? 'bg-white/10 text-white' : getSeverityBadgeClass(inc.severity)
                    }`}>
                      {inc.severity}
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    <h4 className="font-bold text-sm tracking-tight line-clamp-1">{inc.title}</h4>
                    <p className={`text-[10px] font-medium leading-normal ${selectedIncidentId === inc.id ? 'text-slate-300' : 'text-slate-500'}`}>
                      {inc.location} • {inc.category}
                    </p>
                  </div>
                  
                  <p className={`text-[11px] font-medium line-clamp-2 leading-relaxed ${selectedIncidentId === inc.id ? 'text-slate-200' : 'text-slate-650'}`}>
                    {inc.description}
                  </p>

                  <div className="flex justify-between items-center text-[9px] font-semibold pt-1 border-t border-slate-100/50">
                    <span className={selectedIncidentId === inc.id ? 'text-slate-400' : 'text-slate-450'}>Le {inc.dateCreated}</span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" /> {inc.comments.length} comm.
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center py-10 text-xs text-slate-400">Aucun signalement technique actif.</p>
            )}
          </div>
        </div>

        {/* Right Side: Detailed View Timeline and Comments */}
        <div className="lg:col-span-7" id="incidents-detail-view">
          {selectedIncident ? (
            <div className="bg-white rounded-2xl border border-slate-150 p-6 space-y-6 shadow-xs">
              
              {/* Detailed Card Title & Status info */}
              <div className="space-y-3 pb-4 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[10px] font-black px-2.5 py-0.8 rounded uppercase ${getStatusBadgeClass(selectedIncident.status)}`}>
                    {selectedIncident.status}
                  </span>
                  <span className={`text-[10px] font-black px-2.5 py-0.8 rounded uppercase ${getSeverityBadgeClass(selectedIncident.severity)}`}>
                    Gravité {selectedIncident.severity}
                  </span>
                  <span className="bg-slate-150 text-slate-700 font-bold px-2 py-0.8 rounded-md text-[10px] uppercase">
                    {selectedIncident.category}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight leading-snug">
                    {selectedIncident.title}
                  </h3>
                  <p className="text-xs text-slate-500 font-semibold">
                    Lieu exact : {selectedIncident.location} — Signalé par un résident le {selectedIncident.dateCreated}
                  </p>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed font-semibold">
                  {selectedIncident.description}
                </p>
              </div>

              {/* Progress Tracker Status Pipeline */}
              <div className="space-y-3">
                <h4 className="font-bold text-xs text-slate-800">Évolution de la résolution</h4>
                
                <div className="grid grid-cols-6 gap-1 md:gap-2">
                  {['Signalé', 'Diagnostic', 'Devis reçu', 'Planifié', 'En cours', 'Résolu'].map((step, idx, arr) => {
                    const stepsIndex = arr.indexOf(selectedIncident.status);
                    const isPassed = arr.indexOf(step) <= stepsIndex;
                    const isCurrent = step === selectedIncident.status;

                    return (
                      <div key={idx} className="space-y-1 text-center">
                        <div className={`h-1.5 rounded-full transition-all ${
                          isCurrent ? 'bg-amber-500' : isPassed ? 'bg-slate-900' : 'bg-slate-150'
                        }`}></div>
                        <p className={`text-[8px] md:text-[9px] font-extrabold truncate ${
                          isCurrent ? 'text-amber-600 font-black' : isPassed ? 'text-slate-850' : 'text-slate-400'
                        }`}>
                          {step}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quotes / Contractor details */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-4">
                <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-slate-650" /> Devis d'intervention artisan
                </h4>

                {selectedIncident.contractorName ? (
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div className="space-y-1 text-xs">
                      <p className="font-bold text-slate-900">{selectedIncident.contractorName}</p>
                      <p className="text-rose-600 font-bold font-mono text-[13px]">{selectedIncident.contractorQuote?.toLocaleString('fr-FR')} € TTC</p>
                      <p className="text-[10px] text-slate-450">À la charge du syndicat des copropriétaires (clé bâtiment)</p>
                    </div>

                    <div className="flex gap-2">
                      {selectedIncident.status === 'Devis reçu' && (currentRole === 'Conseil Syndical' || currentRole === 'Syndic') && (
                        <button
                          onClick={() => handleApproveQuote(selectedIncident)}
                          className="cursor-pointer bg-slate-950 hover:bg-slate-800 text-white text-[10px] font-extrabold px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1"
                        >
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Approuver le Devis
                        </button>
                      )}
                      
                      {selectedIncident.status === 'Planifié' && currentRole === 'Syndic' && (
                        <button
                          onClick={() => onUpdateIncidentStatus(selectedIncident.id, 'En cours')}
                          className="cursor-pointer bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-extrabold px-3.5 py-2 rounded-lg transition-colors"
                        >
                          Lancer réparations
                        </button>
                      )}

                      {selectedIncident.status === 'En cours' && currentRole === 'Syndic' && (
                        <button
                          onClick={() => onUpdateIncidentStatus(selectedIncident.id, 'Résolu')}
                          className="cursor-pointer bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-extrabold px-3.5 py-2 rounded-lg transition-colors"
                        >
                          Marquer Diagnostiqué & Résolu
                        </button>
                      )}

                      {selectedIncident.status === 'Résolu' && (
                        <span className="text-emerald-700 bg-emerald-100 text-[10px] font-black uppercase px-2.5 py-1.5 rounded-lg flex items-center gap-1">
                          ✓ Intervention achevée
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-500">Aucun artisan assigné à ce jour.</p>
                    
                    {currentRole === 'Syndic' && (
                      <form onSubmit={submitContractorDetails} className="space-y-3 pt-2 text-xs font-semibold text-slate-700 border-t border-slate-200">
                        <p className="text-[10px] text-slate-450 uppercase">Rattacher un artisan & devis (Syndic uniquement)</p>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            required
                            placeholder="Nom de l'entreprise"
                            value={newContractorName}
                            onChange={(e) => setNewContractorName(e.target.value)}
                            className="bg-white border p-2 rounded-lg text-xs"
                          />
                          <input
                            type="number"
                            required
                            min={1}
                            placeholder="Montant du devis (€)"
                            value={newContractorPrice || ''}
                            onChange={(e) => setNewContractorPrice(Number(e.target.value))}
                            className="bg-white border p-2 rounded-lg text-xs"
                          />
                        </div>
                        <button
                          type="submit"
                          className="cursor-pointer bg-slate-900 text-white text-[10px] px-3.5 py-2 rounded-lg hover:bg-slate-800"
                        >
                          Saisir le devis
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>

              {/* Discussion thread / Commentary */}
              <div className="space-y-4">
                <h4 className="font-bold text-xs text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <MessageSquare className="w-4 h-4 text-slate-500" /> Fils d'échange et commentaires ({selectedIncident.comments.length})
                </h4>

                <div className="space-y-3" id="incident-comments-thread">
                  {selectedIncident.comments.map((comm) => (
                    <div key={comm.id} className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex gap-3 text-xs">
                      <div className="w-7 h-7 bg-slate-250 rounded-full flex items-center justify-center text-slate-600 shrink-0 font-bold uppercase border">
                        {comm.authorName[0]}
                      </div>
                      
                      <div className="space-y-1.5 grow">
                        <div className="flex justify-between items-center text-[10px]">
                          <p className="font-black text-slate-800">
                            {comm.authorName} <span className="font-semibold text-slate-450 bg-slate-200 px-1 py-0.2 rounded shrink-0">{comm.authorRole}</span>
                          </p>
                          <span className="text-slate-450 font-mono">{comm.date}</span>
                        </div>
                        <p className="text-slate-600 font-medium leading-relaxed">{comm.content}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendComment} className="flex gap-2 text-xs pt-1">
                  <input
                    type="text"
                    placeholder="Posez une question ou donnez un détail opérationnel..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="grow p-2.5 border border-slate-200 rounded-xl font-medium focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer bg-slate-900 hover:bg-slate-850 text-white px-4.5 rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" /> Envoyer
                  </button>
                </form>
              </div>

            </div>
          ) : (
            <div className="h-48 flex justify-center items-center text-slate-450 bg-slate-50 border border-dashed rounded-2xl">
              Aucun incident sélectionné ou correspond aux filtres.
            </div>
          )}
        </div>

      </div>

      {/* Modal: Report Incident Form */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-900/10 space-y-4 animate-fade-in text-xs font-semibold text-slate-700">
            
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-600 animate-pulse" /> Déclarer un incident de copropriété
              </h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleReportForm} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block">Intitulé du problème</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Fuite d'eau au parking sous-sol - Box 14"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block">Description détaillée</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Précisez la nature du dommage, les dégâts occasionnés et l'urgence immédiate..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg focus:outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block">Localisation exacte</label>
                  <input
                    type="text"
                    required
                    placeholder="Bât A, 1er étage couloir"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg"
                  />
                </div>
                
                <div className="space-y-1.5 font-bold">
                  <label className="block">Catégorie technique</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg cursor-pointer"
                  >
                    <option value="Plomberie">Plomberie</option>
                    <option value="Ascenseur">Ascenseur</option>
                    <option value="Électricité">Électricité</option>
                    <option value="Gros oeuvre">Gros oeuvre</option>
                    <option value="Espaces communs">Espaces communs</option>
                    <option value="Sécurité">Sécurité</option>
                    <option value="Autre">Autre</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5 font-bold">
                <label className="block">Degré d'urgence</label>
                <div className="grid grid-cols-4 gap-2">
                  {['Basse', 'Moyenne', 'Élevée', 'Critique'].map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setNewSeverity(sev as any)}
                      className={`cursor-pointer border py-2 rounded-lg text-[11px] font-bold transition-all text-center ${
                        newSeverity === sev 
                          ? 'bg-slate-900 border-slate-900 text-white' 
                          : 'bg-white text-slate-650 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 py-2.5 rounded-xl font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-rose-600 hover:bg-rose-500 text-white py-2.5 rounded-xl font-bold cursor-pointer"
                >
                  Publier l'alerte
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}
