import React, { useState, useMemo } from 'react';
import { 
  Vote, 
  Calendar, 
  MapPin, 
  Clock, 
  ChevronRight, 
  Info,
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Inbox,
  Plus,
  Users,
  PieChart
} from 'lucide-react';
import { AssemblyMeeting, CoOwner, Resolution, Lot } from '../types';

interface AssemblyMeetingsProps {
  currentRole: 'Copropriétaire' | 'Conseil Syndical' | 'Syndic';
  currentUser: CoOwner;
  coOwners: CoOwner[];
  lots: Lot[];
  meetings: AssemblyMeeting[];
  onAddResolution: (meetingId: string, resolution: Omit<Resolution, 'id' | 'status' | 'votes'>) => void;
  onCastVote: (meetingId: string, resolutionId: string, vote: 'Pour' | 'Contre' | 'Abstention', userTantiemes: number) => void;
}

export default function AssemblyMeetings({
  currentRole,
  currentUser,
  coOwners,
  lots,
  meetings,
  onAddResolution,
  onCastVote
}: AssemblyMeetingsProps) {
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(meetings[0]?.id || null);

  // Form states for resolution draft
  const [showAddResModal, setShowAddResModal] = useState(false);
  const [resTitle, setResTitle] = useState('');
  const [resDesc, setResDesc] = useState('');
  const [resCategory, setResCategory] = useState('Travaux');
  const [resBudget, setResBudget] = useState<number>(0);
  const [resTantiemesRequired, setResTantiemesRequired] = useState<number>(501); // 501 by default (Article 24)

  const selectedMeeting = useMemo(() => {
    return meetings.find(m => m.id === selectedMeetingId);
  }, [meetings, selectedMeetingId]);

  // Calculate user tantièmes based on owned property lots
  const userTotalTantiemes = useMemo(() => {
    const userLots = lots.filter(l => l.coOwnerId === currentUser.id);
    return userLots.reduce((sum, l) => sum + l.tantiemes, 0);
  }, [lots, currentUser]);

  const handleCreateResolution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resTitle || !resDesc || !selectedMeetingId) return;

    onAddResolution(selectedMeetingId, {
      title: resTitle,
      description: resDesc,
      category: resCategory,
      budget: resBudget > 0 ? Number(resBudget) : undefined,
      tantiemesRequired: Number(resTantiemesRequired)
    });

    setResTitle('');
    setResDesc('');
    setResBudget(0);
    setResTantiemesRequired(501);
    setShowAddResModal(false);
  };

  const handleVoteSubmit = (resolutionId: string, decision: 'Pour' | 'Contre' | 'Abstention') => {
    if (!selectedMeetingId || userTotalTantiemes <= 0) return;
    onCastVote(selectedMeetingId, resolutionId, decision, userTotalTantiemes);
  };

  // Perform legal weighted calculations on resolutions
  const computeResolutionVotesResult = (resolution: Resolution) => {
    let pourTantiemes = 0;
    let contreTantiemes = 0;
    let abstentionTantiemes = 0;

    resolution.votes.forEach(vt => {
      if (vt.vote === 'Pour') pourTantiemes += vt.tantiemes;
      if (vt.vote === 'Contre') contreTantiemes += vt.tantiemes;
      if (vt.vote === 'Abstention') abstentionTantiemes += vt.tantiemes;
    });

    const totalVoted = pourTantiemes + contreTantiemes + abstentionTantiemes;
    
    // Check if approved based on the specific required majorities
    // In French copropriété, let's say:
    // Simple Majority (Art 24): approved if Pour > Contre. Tantièmes required: 501 of active voters or simple relative choice.
    // Absolute Majority (Art 25): approved if Pour >= tantiemesRequired (usually 501 / 1000 of the entire copropriété).
    const isApproved = pourTantiemes >= resolution.tantiemesRequired;

    return {
      pourTantiemes,
      contreTantiemes,
      abstentionTantiemes,
      totalVoted,
      isApproved,
      percentagePour: totalVoted > 0 ? Math.round((pourTantiemes / totalVoted) * 100) : 0,
      percentageContre: totalVoted > 0 ? Math.round((contreTantiemes / totalVoted) * 100) : 0,
      percentageAbstention: totalVoted > 0 ? Math.round((abstentionTantiemes / totalVoted) * 100) : 0,
    };
  };

  return (
    <div className="space-y-6" id="general-assembly-module">
      {/* Header and Select Meeting tabs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Portail de Vote & Assemblées</h2>
          <p className="text-xs text-slate-500">Préparez et formulez vos votes sur les résolutions de copropriété enregistrées</p>
        </div>

        {/* Board toggles */}
        <div className="flex bg-slate-100 p-1 rounded-xl w-full md:w-auto" id="assembly-selectors">
          {meetings.map((meet) => (
            <button
              key={meet.id}
              onClick={() => setSelectedMeetingId(meet.id)}
              className={`cursor-pointer px-3.5 py-1.8 text-xs font-bold rounded-lg transition-all grow md:grow-0 whitespace-nowrap ${
                selectedMeetingId === meet.id 
                  ? 'bg-slate-900 text-white shadow-xs' 
                  : 'text-slate-650 hover:text-slate-950'
              }`}
            >
              AG {new Date(meet.date).getFullYear()} ({meet.status})
            </button>
          ))}
        </div>
      </div>

      {selectedMeeting ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="assembly-active-details">
          
          {/* Left panel: Info and stats */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-150 p-5 space-y-4 shadow-xs">
              <span className={`inline-block px-2.5 py-0.5 text-[9px] font-black rounded uppercase ${
                selectedMeeting.status === 'Planifiée' ? 'bg-amber-100 text-amber-800' : 'bg-slate-150 text-slate-700'
              }`}>
                Session {selectedMeeting.status}
              </span>

              <h3 className="font-bold text-slate-950 text-base leading-tight">
                {selectedMeeting.title}
              </h3>
              <p className="text-xs text-slate-650 leading-relaxed font-semibold">
                {selectedMeeting.description}
              </p>

              <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600 font-bold font-mono">
                <p className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-450 shrink-0" />
                  <span>Le {selectedMeeting.date} à {selectedMeeting.time}</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-450 shrink-0" />
                  <span className="truncate">{selectedMeeting.location}</span>
                </p>
              </div>

              {/* User Voting Weight card */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <p className="text-[10px] text-slate-500 font-bold uppercase">Poids de votre vote :</p>
                {userTotalTantiemes > 0 ? (
                  <div className="space-y-1 mt-1">
                    <p className="text-sm font-extrabold text-slate-900">{userTotalTantiemes} / 1000 tantièmes</p>
                    <p className="text-[10px] text-emerald-700 font-semibold leading-normal">
                      Vos voix seront calculés au pro-rata exact lors de l'expression du vote.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1 mt-1">
                    <p className="text-xs font-bold text-slate-400">0 tantièmes (Compte Gestion/Syndic)</p>
                    <p className="text-[10px] text-slate-500 leading-normal font-normal">
                      En tant que Syndic ou Conseil, vous supervisez mais ne disposez pas de tantièmes en nom propre.
                    </p>
                  </div>
                )}
              </div>

              {/* Control triggers for Syndic */}
              {selectedMeeting.status === 'Planifiée' && currentRole === 'Syndic' && (
                <button
                  onClick={() => setShowAddResModal(true)}
                  className="cursor-pointer w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Ajouter une résolution
                </button>
              )}
            </div>

            {/* Quorum / Tantiemes Gauge Indicator */}
            <div className="bg-slate-50 rounded-2xl border border-slate-150 p-5 space-y-3">
              <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-slate-500" /> État des émargements & Quorum
              </h4>
              <p className="text-[11px] text-slate-600 leading-normal">
                En copropriété fr, l'atteinte du quorum garantit la validité juridique de la délibération.
              </p>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold font-mono">
                  <span>Voix actives représentées</span>
                  <span>780 / 1000</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="bg-emerald-600 h-2 rounded-full" style={{ width: '78%' }}></div>
                </div>
                <p className="text-[9px] text-emerald-700 font-black tracking-normal uppercase pt-0.5">Quorum atteint (Plus de 50%)</p>
              </div>
            </div>
          </div>


          {/* Right panel: Resolutions voting dashboard */}
          <div className="lg:col-span-8 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Résolutions à l'ordre du jour</h3>

            <div className="space-y-5" id="resolutions-board">
              {selectedMeeting.resolutions.map((res, index) => {
                const results = computeResolutionVotesResult(res);
                const userHasVoted = res.votes.find(vt => vt.coOwnerId === currentUser.id);

                return (
                  <div key={res.id} className="bg-white p-5 rounded-2xl border border-slate-150 shadow-xs space-y-4">
                    
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1">
                        <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                          Résolution {index + 1} • {res.category}
                        </span>
                        <h4 className="font-black text-slate-900 text-sm leading-snug">
                          {res.title}
                        </h4>
                      </div>

                      {/* Vote status pill */}
                      {selectedMeeting.status === 'Terminée' ? (
                        res.status === 'Adoptée' ? (
                          <span className="bg-emerald-100 text-emerald-850 text-[10px] font-black px-2.5 py-0.8 rounded-md uppercase flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> Adoptee
                          </span>
                        ) : (
                          <span className="bg-rose-100 text-rose-800 text-[10px] font-black px-2.5 py-0.8 rounded-md uppercase flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> Rejetee
                          </span>
                        )
                      ) : (
                        results.isApproved ? (
                          <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black px-2.5 py-0.8 rounded-md uppercase border border-emerald-200">
                            Majorité acquise (Provisoire)
                          </span>
                        ) : (
                          <span className="bg-amber-50 text-amber-600 text-[10px] font-black px-2.5 py-0.8 rounded-md uppercase border border-amber-200">
                            Quorum insuffisant
                          </span>
                        )
                      )}
                    </div>

                    <p className="text-xs text-slate-650 leading-relaxed font-medium">
                      {res.description}
                    </p>

                    {res.budget && (
                      <div className="bg-indigo-50/40 p-3 rounded-xl border border-indigo-100 text-xs font-semibold flex items-center justify-between text-indigo-950">
                        <span>Budget estimatif travaux :</span>
                        <span className="font-mono font-bold text-slate-900 text-sm">{res.budget.toLocaleString()} € TTC</span>
                      </div>
                    )}

                    {/* VOTE STATS GAUGE CHANNELS */}
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <div className="flex justify-between items-center text-[10px] text-slate-450 font-bold uppercase">
                        <span>Répartition des voix (tantièmes émis : {results.totalVoted}/1000)</span>
                        <span>Seuil d'adoption : {res.tantiemesRequired}/1000</span>
                      </div>

                      {results.totalVoted > 0 ? (
                        <div className="space-y-1">
                          <div className="flex h-3.5 rounded-lg overflow-hidden font-mono font-extrabold text-[9px] text-white">
                            {results.pourTantiemes > 0 && (
                              <div 
                                className="bg-emerald-500 h-full flex items-center justify-center transition-all" 
                                style={{ width: `${(results.pourTantiemes / 1000) * 100}%` }}
                                title={`Pour: ${results.pourTantiemes} millièmes`}
                              >
                                {results.pourTantiemes}
                              </div>
                            )}
                            {results.contreTantiemes > 0 && (
                              <div 
                                className="bg-rose-500 h-full flex items-center justify-center transition-all" 
                                style={{ width: `${(results.contreTantiemes / 1000) * 100}%` }}
                                title={`Contre: ${results.contreTantiemes} millièmes`}
                              >
                                {results.contreTantiemes}
                              </div>
                            )}
                            {results.abstentionTantiemes > 0 && (
                              <div 
                                className="bg-slate-400 h-full flex items-center justify-center transition-all" 
                                style={{ width: `${(results.abstentionTantiemes / 1000) * 100}%` }}
                                title={`Abstention: ${results.abstentionTantiemes} millièmes`}
                              >
                                {results.abstentionTantiemes}
                              </div>
                            )}
                          </div>
                          
                          <div className="flex justify-between text-[10px] font-bold text-slate-600">
                            <span className="text-emerald-600">Pour : {results.pourTantiemes} ({results.percentagePour}%)</span>
                            <span className="text-rose-600">Contre : {results.contreTantiemes} ({results.percentageContre}%)</span>
                            <span className="text-slate-500">Abstention : {results.abstentionTantiemes} ({results.percentageAbstention}%)</span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-[10px] text-slate-400 italic">Aucun vote n'a été exprimé pour l'instant.</p>
                      )}
                    </div>

                    {/* INTERACTIVE ACTIONS BOX */}
                    {selectedMeeting.status === 'Planifiée' && (
                      <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-slate-900">
                            {userHasVoted ? `Votre vote : "${userHasVoted.vote}"` : "Exprimez votre vote"}
                          </p>
                          <p className="text-[10px] text-slate-500 font-medium">
                            {userTotalTantiemes > 0 
                              ? `Votre bulletin pèse ${userTotalTantiemes} millièmes.` 
                              : "Vous n'avez pas de tantièmes éligibles pour voter."}
                          </p>
                        </div>

                        {userTotalTantiemes > 0 && (
                          <div className="flex gap-2 w-full sm:w-auto text-[11px] font-black">
                            <button
                              onClick={() => handleVoteSubmit(res.id, 'Pour')}
                              className={`cursor-pointer grow sm:grow-0 px-4 py-2 rounded-lg border transition-all ${
                                userHasVoted?.vote === 'Pour' 
                                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' 
                                  : 'bg-white text-emerald-700 border-slate-200 hover:bg-emerald-50'
                              }`}
                            >
                              Pour
                            </button>
                            <button
                              onClick={() => handleVoteSubmit(res.id, 'Contre')}
                              className={`cursor-pointer grow sm:grow-0 px-4 py-2 rounded-lg border transition-all ${
                                userHasVoted?.vote === 'Contre' 
                                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs' 
                                  : 'bg-white text-rose-700 border-slate-200 hover:bg-rose-50'
                              }`}
                            >
                              Contre
                            </button>
                            <button
                              onClick={() => handleVoteSubmit(res.id, 'Abstention')}
                              className={`cursor-pointer grow sm:grow-0 px-4 py-2 rounded-lg border transition-all ${
                                userHasVoted?.vote === 'Abstention' 
                                  ? 'bg-slate-800 text-white border-slate-800 shadow-xs' 
                                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              Abstenir
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          </div>

        </div>
      ) : (
        <div className="h-48 flex justify-center items-center text-slate-400 bg-slate-50 border border-dashed rounded-2xl">
          Sélectionnez une assemblée générale dans les onglets.
        </div>
      )}


      {/* Modal - Add Resolution */}
      {showAddResModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 text-xs font-semibold text-slate-700">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Nouvelle Résolution de Copropriété</h3>
              <button 
                onClick={() => setShowAddResModal(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateResolution} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block">Intitulé de la résolution</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vote du ravalement d'étanchéité toiture terrasse"
                  value={resTitle}
                  onChange={(e) => setResTitle(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg focus:outline-none"
                />
              </div>

              <div className="space-y-1.5 font-bold">
                <label className="block">Présentation détaillée et motifs</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Décrivez clairement la résolution soumise au vote ainsi que les aspects financiers ou techniques..."
                  value={resDesc}
                  onChange={(e) => setResDesc(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg focus:outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block">Type de délibération</label>
                  <select
                    value={resCategory}
                    onChange={(e) => setResCategory(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg cursor-pointer animate-fade-in"
                  >
                    <option value="Travaux">Travaux / Investissement</option>
                    <option value="Finances">Comptabilité / Budget</option>
                    <option value="Sécurité">Sécurité / Hall</option>
                    <option value="Règlement">Réglementaire / Statuts</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block">Majorité requise (Millièmes)</label>
                  <select
                    value={resTantiemesRequired}
                    onChange={(e) => setResTantiemesRequired(Number(e.target.value))}
                    className="w-full p-2.5 border border-slate-200 rounded-lg cursor-pointer"
                  >
                    <option value={334}>Majorité relative (Art. 24 - 1/3)</option>
                    <option value={501}>Majorité absolue (Art. 25 - 501 voix)</option>
                    <option value={667}>Double majorité (Art. 26 - 2/3 voix)</option>
                    <option value={1000}>Unanimité complète (1000 voix)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block">Budget TTC Alloué (Laisse vide si aucun)</label>
                <input
                  type="number"
                  placeholder="Ex: 14500"
                  value={resBudget || ''}
                  onChange={(e) => setResBudget(Number(e.target.value))}
                  className="w-full p-2.5 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="flex gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddResModal(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 py-2.5 rounded-xl font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl font-bold cursor-pointer"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
