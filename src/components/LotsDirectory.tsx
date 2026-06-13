import React, { useState, useMemo } from 'react';
import { 
  Building, 
  Users, 
  Search, 
  Filter, 
  Plus, 
  Mail, 
  Phone, 
  Hash, 
  Layers, 
  Activity,
  Edit,
  Trash2
} from 'lucide-react';
import { Lot, CoOwner } from '../types';

interface LotsDirectoryProps {
  currentRole: 'Copropriétaire' | 'Conseil Syndical' | 'Syndic';
  coOwners: CoOwner[];
  lots: Lot[];
  onAddCoOwner: (coOwner: Omit<CoOwner, 'id'>) => void;
  onAddLot: (lot: Omit<Lot, 'id'>) => void;
}

export default function LotsDirectory({
  currentRole,
  coOwners,
  lots,
  onAddCoOwner,
  onAddLot
}: LotsDirectoryProps) {
  const [activeTab, setActiveTab] = useState<'lots' | 'coproprietaires'>('lots');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [buildingFilter, setBuildingFilter] = useState<string>('All');

  // Multi-fields search on co-owners
  const filteredCoOwners = useMemo(() => {
    return coOwners.filter(co => {
      const query = searchQuery.toLowerCase();
      const matchSearch = 
        co.name.toLowerCase().includes(query) ||
        co.email.toLowerCase().includes(query) ||
        co.phone.toLowerCase().includes(query) ||
        co.role.toLowerCase().includes(query);
      return matchSearch;
    });
  }, [coOwners, searchQuery]);

  // Search and filter on lots
  const filteredLots = useMemo(() => {
    return lots.filter(lot => {
      const query = searchQuery.toLowerCase();
      const coOwner = coOwners.find(co => co.id === lot.coOwnerId);
      const ownerName = coOwner ? coOwner.name.toLowerCase() : '';
      
      const matchSearch = 
        lot.number.toLowerCase().includes(query) ||
        lot.type.toLowerCase().includes(query) ||
        lot.building.toLowerCase().includes(query) ||
        ownerName.includes(query);

      const matchType = typeFilter === 'All' || lot.type === typeFilter;
      const matchBuilding = buildingFilter === 'All' || lot.building === buildingFilter;

      return matchSearch && matchType && matchBuilding;
    });
  }, [lots, coOwners, searchQuery, typeFilter, buildingFilter]);

  // Calculations
  const totalTantiemesCommitted = useMemo(() => {
    return lots.reduce((sum, l) => sum + l.tantiemes, 0);
  }, [lots]);

  const totalSurface = useMemo(() => {
    return lots.reduce((sum, l) => sum + l.surface, 0);
  }, [lots]);

  // Form State for Adding Co-Owner
  const [showAddCoOwnerModal, setShowAddCoOwnerModal] = useState(false);
  const [newCoOwnerName, setNewCoOwnerName] = useState('');
  const [newCoOwnerEmail, setNewCoOwnerEmail] = useState('');
  const [newCoOwnerPhone, setNewCoOwnerPhone] = useState('');
  const [newCoOwnerRole, setNewCoOwnerRole] = useState<'Copropriétaire' | 'Conseil Syndical'>('Copropriétaire');

  // Form State for Adding Lot
  const [showAddLotModal, setShowAddLotModal] = useState(false);
  const [newLotNumber, setNewLotNumber] = useState('');
  const [newLotType, setNewLotType] = useState<'Appartement' | 'Parking' | 'Cave' | 'Local commercial'>('Appartement');
  const [newLotBuilding, setNewLotBuilding] = useState('A');
  const [newLotFloor, setNewLotFloor] = useState('RDC');
  const [newLotSurface, setNewLotSurface] = useState<number>(50);
  const [newLotTantiemes, setNewLotTantiemes] = useState<number>(50);
  const [newLotOwnerId, setNewLotOwnerId] = useState(coOwners[0]?.id || '');

  const handleAddCoOwnerForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoOwnerName || !newCoOwnerEmail || !newCoOwnerPhone) return;
    
    onAddCoOwner({
      name: newCoOwnerName,
      email: newCoOwnerEmail,
      phone: newCoOwnerPhone,
      role: newCoOwnerRole,
      joinedDate: new Date().toLocaleDateString('fr-FR'),
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 100000)}?w=150&auto=format&fit=crop&q=80`
    });

    // Reset fields
    setNewCoOwnerName('');
    setNewCoOwnerEmail('');
    setNewCoOwnerPhone('');
    setNewCoOwnerRole('Copropriétaire');
    setShowAddCoOwnerModal(false);
  };

  const handleAddLotForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLotNumber || !newLotOwnerId) return;

    onAddLot({
      number: newLotNumber,
      type: newLotType,
      building: newLotBuilding,
      floor: newLotFloor,
      surface: Number(newLotSurface),
      tantiemes: Number(newLotTantiemes),
      coOwnerId: newLotOwnerId
    });

    // Reset fields
    setNewLotNumber('');
    setNewLotType('Appartement');
    setNewLotBuilding('A');
    setNewLotFloor('RDC');
    setNewLotSurface(50);
    setNewLotTantiemes(50);
    setShowAddLotModal(false);
  };

  return (
    <div className="space-y-6" id="lots-directory-container">
      {/* Header and top tab toggles */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/30 pb-4 animate-fade-in" id="directory-header">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Membres & Lots de Copropriété</h2>
          <p className="text-xs text-slate-500 font-semibold text-slate-600">Cartographie des tantièmes et carnet de relations professionnelles</p>
        </div>

        <div className="flex bg-slate-200/50 backdrop-blur-sm p-1 rounded-2xl border border-white/40">
          <button
            onClick={() => { setActiveTab('lots'); setSearchQuery(''); }}
            className={`cursor-pointer px-4.5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
              activeTab === 'lots' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:text-indigo-950'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Lots & Tantièmes
          </button>
          <button
            onClick={() => { setActiveTab('coproprietaires'); setSearchQuery(''); }}
            className={`cursor-pointer px-4.5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
              activeTab === 'coproprietaires' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:text-indigo-950'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Co-propriétaires
          </button>
        </div>
      </div>

      {/* Statistics board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="directory-stats">
        <div className="glass-card p-4 rounded-3xl flex items-center gap-4 animate-fade-in">
          <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-md shadow-indigo-150">
            <Hash className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold uppercase">Clé de répartition</p>
            <h4 className="text-lg font-bold font-mono text-slate-800">{totalTantiemesCommitted} / 1000 tantièmes</h4>
          </div>
        </div>

        <div className="glass-card p-4 rounded-3xl flex items-center gap-4 animate-fade-in">
          <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-md shadow-indigo-150">
            <Building className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold uppercase">Surface habitable totale</p>
            <h4 className="text-lg font-bold font-mono text-slate-800">{totalSurface.toLocaleString('fr-FR')} m²</h4>
          </div>
        </div>

        <div className="glass-card p-4 rounded-3xl flex items-center gap-4 animate-fade-in">
          <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-md shadow-indigo-150">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold uppercase">Fiches de contact actives</p>
            <h4 className="text-lg font-bold font-mono text-slate-800">{coOwners.length} fiches</h4>
          </div>
        </div>
      </div>

      {/* Control panel & search */}
      <div className="glass-card p-4 rounded-3xl flex flex-col md:flex-row gap-3 items-center justify-between" id="directory-controls">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-indigo-900 absolute left-3.5 top-1/2 -translate-y-1/2 font-bold" />
          <input
            type="text"
            placeholder={activeTab === 'lots' ? "Rechercher un lot, bat, copropriétaire..." : "Rechercher par nom, email..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 glass-input rounded-2xl text-xs font-semibold focus:ring-1 focus:ring-indigo-500/45 focus:outline-none transition-all"
          />
        </div>

        {activeTab === 'lots' && (
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <div className="flex items-center gap-1.5 bg-white/50 px-3 py-1.5 rounded-2xl border border-white/40 shadow-xs">
              <Filter className="w-3.5 h-3.5 text-indigo-700" />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-700 outline-none cursor-pointer"
              >
                <option value="All">Tous les types</option>
                <option value="Appartement">Appartements</option>
                <option value="Parking">Parkings</option>
                <option value="Cave">Caves</option>
                <option value="Local commercial">Locaux commerciaux</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-white/50 px-3 py-1.5 rounded-2xl border border-white/40 shadow-xs">
              <Building className="w-3.5 h-3.5 text-indigo-700" />
              <select
                value={buildingFilter}
                onChange={(e) => setBuildingFilter(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-700 outline-none cursor-pointer"
              >
                <option value="All">Tous les bâtiments</option>
                <option value="A">Bâtiment A</option>
                <option value="B">Bâtiment B</option>
                <option value="Souterrain">Souterrain</option>
                <option value="Sous-sol">Sous-sol</option>
              </select>
            </div>
          </div>
        )}

        {/* Action Button for Syndic role */}
        {currentRole === 'Syndic' && (
          <div className="w-full md:w-auto self-end md:self-center">
            {activeTab === 'lots' ? (
              <button
                onClick={() => setShowAddLotModal(true)}
                className="bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 w-full cursor-pointer shadow-md shadow-indigo-150"
              >
                <Plus className="w-4 h-4" /> Enregistrer un lot
              </button>
            ) : (
              <button
                onClick={() => setShowAddCoOwnerModal(true)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 w-full cursor-pointer shadow-md shadow-emerald-150"
              >
                <Plus className="w-4 h-4" /> Ajouter un copropriétaire
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Contents Display */}
      {activeTab === 'lots' ? (
        <div className="glass-card rounded-3xl overflow-hidden shadow-sm" id="lots-table-box">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-indigo-600/10 border-b border-white/40 text-[10px] text-slate-700 font-bold tracking-wider uppercase">
                  <th className="px-5 py-3">Numéro</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Bâtiment / Étage</th>
                  <th className="px-5 py-3">Surface</th>
                  <th className="px-5 py-3">Tantièmes</th>
                  <th className="px-5 py-3">Propriétaire assigné</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/30 text-xs font-semibold text-slate-700">
                {filteredLots.length > 0 ? (
                  filteredLots.map((lot) => {
                    const owner = coOwners.find(co => co.id === lot.coOwnerId);
                    return (
                      <tr key={lot.id} className="hover:bg-white/40 transition-colors">
                        <td className="px-5 py-4 font-bold text-slate-950 font-mono">
                          {lot.number}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${
                            lot.type === 'Appartement' ? 'bg-indigo-50/80 text-indigo-750 border border-indigo-200' :
                            lot.type === 'Local commercial' ? 'bg-purple-50/80 text-purple-750 border border-purple-200' :
                            lot.type === 'Parking' ? 'bg-amber-100/80 text-amber-800 border border-amber-200' :
                            'bg-slate-100/80 text-slate-850'
                          }`}>
                            {lot.type}
                          </span>
                        </td>
                        <td className="px-5 py-4 font-semibold text-slate-800">
                          Bât. {lot.building} • {lot.floor}
                        </td>
                        <td className="px-5 py-4 font-mono text-slate-600 font-bold">
                          {lot.surface} m²
                        </td>
                        <td className="px-5 py-4 font-bold font-mono text-indigo-950 text-sm">
                          {lot.tantiemes} / 1000
                        </td>
                        <td className="px-5 py-4">
                          {owner ? (
                            <div className="flex items-center gap-2">
                              {owner.avatar && (
                                <img src={owner.avatar} referrerPolicy="no-referrer" alt={owner.name} className="w-5 h-5 rounded-full object-cover border border-white" />
                              )}
                              <span className="font-bold text-slate-950">{owner.name}</span>
                              <span className="text-[10px] bg-indigo-100/60 text-indigo-800 border border-indigo-200/50 px-1.5 py-0.2 rounded font-bold">{owner.role}</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic font-medium">Non assigné</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400 font-normal">
                      Aucun lot ne correspond aux critères de recherche.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Copropriétaires Directory Profile Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in" id="coproprietaires-grid">
          {filteredCoOwners.length > 0 ? (
            filteredCoOwners.map((owner) => {
              // Calculate owned tantiemes
              const ownLots = lots.filter(l => l.coOwnerId === owner.id);
              const totalTantiemes = ownLots.reduce((sum, l) => sum + l.tantiemes, 0);

              return (
                <div key={owner.id} className="glass-card rounded-3xl p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-indigo-300 transition-all duration-250">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <img 
                        src={owner.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'} 
                        alt={owner.name} 
                        referrerPolicy="no-referrer" 
                        className="w-12 h-12 rounded-full object-cover border border-white/50 shadow-sm shrink-0" 
                      />
                      <div className="space-y-0.5">
                        <h4 className="font-bold text-indigo-950 text-sm leading-tight">{owner.name}</h4>
                        <span className={`inline-block text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                          owner.role === 'Syndic' ? 'bg-indigo-950 text-indigo-100' :
                          owner.role === 'Conseil Syndical' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                          'bg-indigo-100 text-indigo-800 border border-indigo-200'
                        }`}>
                          {owner.role}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 font-bold pt-2 border-t border-white/30">
                      <p className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-indigo-700" />
                        <span className="truncate">{owner.email}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-indigo-700" />
                        <span>{owner.phone}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Activity className="w-3.5 h-3.5 text-indigo-700" />
                        <span className="text-slate-500">Membre depuis le: {owner.joinedDate}</span>
                      </p>
                    </div>
                  </div>

                  <div className="glass-subcard p-3 rounded-2xl border border-white/40 flex items-center justify-between text-xs">
                    <div>
                      <p className="text-[10px] text-slate-500 font-black uppercase">Lots possédés</p>
                      <p className="font-extrabold text-slate-800">{ownLots.length} lot(s)</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-slate-500 font-black uppercase">Tantièmes</p>
                      <p className="font-bold font-mono text-indigo-950">{totalTantiemes} / 1000</p>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-center col-span-full py-8 text-slate-400 text-sm">
              Aucun copropriétaire trouvé.
            </p>
          )}
        </div>
      )}


      {/* Modal - Add Co-Owner */}
      {showAddCoOwnerModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="glass-card rounded-3xl max-w-md w-full p-6 shadow-2xl border border-white/60 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-white/30">
              <h3 className="text-base font-bold text-slate-900">Nouveau copropriétaire</h3>
              <button 
                onClick={() => setShowAddCoOwnerModal(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleAddCoOwnerForm} className="space-y-4 text-xs font-semibold text-slate-700">
              <div className="space-y-1.5">
                <label className="block text-slate-700 font-bold">Nom complet</label>
                <input
                  type="text"
                  required
                  placeholder="Jean Dupont"
                  value={newCoOwnerName}
                  onChange={(e) => setNewCoOwnerName(e.target.value)}
                  className="w-full p-2.5 glass-input rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-slate-700 font-bold">E-mail</label>
                <input
                  type="email"
                  required
                  placeholder="jean.dupont@gmail.com"
                  value={newCoOwnerEmail}
                  onChange={(e) => setNewCoOwnerEmail(e.target.value)}
                  className="w-full p-2.5 glass-input rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-slate-700 font-bold">Téléphone portable</label>
                <input
                  type="text"
                  required
                  placeholder="06 00 00 00 00"
                  value={newCoOwnerPhone}
                  onChange={(e) => setNewCoOwnerPhone(e.target.value)}
                  className="w-full p-2.5 glass-input rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-slate-700 font-bold">Qualité dans la copropriété</label>
                <select
                  value={newCoOwnerRole}
                  onChange={(e) => setNewCoOwnerRole(e.target.value as any)}
                  className="w-full p-2.5 glass-input rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/40 cursor-pointer text-xs font-bold"
                >
                  <option value="Copropriétaire">Copropriétaire</option>
                  <option value="Conseil Syndical">Conseil Syndical (Membre)</option>
                </select>
              </div>

              <div className="flex gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddCoOwnerModal(false)}
                  className="flex-1 bg-white/40 hover:bg-white/65 text-slate-800 py-2.5 rounded-xl font-bold border border-white/40 cursor-pointer shadow-xs transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-bold cursor-pointer shadow-md"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal - Add Lot */}
      {showAddLotModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="glass-card rounded-3xl max-w-md w-full p-6 shadow-2xl border border-white/60 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-white/30">
              <h3 className="text-base font-bold text-slate-900">Nouveau Lot de Copropriété</h3>
              <button 
                onClick={() => setShowAddLotModal(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleAddLotForm} className="space-y-4 text-xs font-semibold text-slate-700">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-bold">Numéro de Lot</label>
                  <input
                    type="text"
                    required
                    placeholder="Lot 15"
                    value={newLotNumber}
                    onChange={(e) => setNewLotNumber(e.target.value)}
                    className="w-full p-2.5 glass-input rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-bold">Type de Lot</label>
                  <select
                    value={newLotType}
                    onChange={(e) => setNewLotType(e.target.value as any)}
                    className="w-full p-2.5 glass-input rounded-xl cursor-pointer text-xs font-bold"
                  >
                    <option value="Appartement">Appartement</option>
                    <option value="Parking">Parking</option>
                    <option value="Cave">Cave</option>
                    <option value="Local commercial">Local commercial</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-bold">Bâtiment</label>
                  <input
                    type="text"
                    required
                    value={newLotBuilding}
                    onChange={(e) => setNewLotBuilding(e.target.value)}
                    className="w-full p-2.5 glass-input rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-bold">Étage / Niveau</label>
                  <input
                    type="text"
                    required
                    value={newLotFloor}
                    onChange={(e) => setNewLotFloor(e.target.value)}
                    className="w-full p-2.5 glass-input rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-bold">Surface (m²)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newLotSurface}
                    onChange={(e) => setNewLotSurface(Number(e.target.value))}
                    className="w-full p-2.5 glass-input rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/40 font-mono"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-bold">Tantièmes (/1000)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newLotTantiemes}
                    onChange={(e) => setNewLotTantiemes(Number(e.target.value))}
                    className="w-full p-2.5 glass-input rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/40 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-slate-700 font-bold">Attribuer au propriétaire</label>
                <select
                  value={newLotOwnerId}
                  onChange={(e) => setNewLotOwnerId(e.target.value)}
                  className="w-full p-2.5 glass-input rounded-xl cursor-pointer text-xs font-bold"
                >
                  <option value="">Sélectionner dans l'index</option>
                  {coOwners.map((owner) => (
                    <option key={owner.id} value={owner.id}>{owner.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddLotModal(false)}
                  className="flex-1 bg-white/40 hover:bg-white/65 text-slate-800 py-2.5 rounded-xl font-bold border border-white/40 cursor-pointer shadow-xs transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-bold cursor-pointer shadow-md shadow-indigo-150"
                >
                  Attribuer lot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
