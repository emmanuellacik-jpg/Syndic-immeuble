import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  Download, 
  UploadCloud, 
  Search, 
  Plus, 
  Megaphone,
  AlertOctagon,
  Calendar,
  Layers,
  FileCheck,
  CheckCircle,
  Clock,
  Trash2,
  File,
  X
} from 'lucide-react';
import { Announcement, BuildingDocument, CoOwner } from '../types';

interface DocumentsFeedProps {
  currentRole: 'Copropriétaire' | 'Conseil Syndical' | 'Syndic';
  currentUser: CoOwner;
  announcements: Announcement[];
  documents: BuildingDocument[];
  onAddAnnouncement: (ann: Omit<Announcement, 'id' | 'date'>) => void;
  onUploadDocument: (doc: Omit<BuildingDocument, 'id' | 'uploadDate'>) => void;
}

export default function DocumentsFeed({
  currentRole,
  currentUser,
  announcements,
  documents,
  onAddAnnouncement,
  onUploadDocument
}: DocumentsFeedProps) {
  const [activeTab, setActiveTab] = useState<'announcements' | 'vault'>('announcements');
  const [searchDocQuery, setSearchDocQuery] = useState('');
  const [docCategoryFilter, setDocCategoryFilter] = useState<string>('All');
  
  // Create Notice forms state
  const [showAddAnn, setShowAddAnn] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annCategory, setAnnCategory] = useState<Announcement['category']>('Information');
  const [annIsImportant, setAnnIsImportant] = useState(false);

  // File Upload emulation states
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadCategory, setUploadCategory] = useState<BuildingDocument['category']>('Technique');

  const filteredDocs = useMemo(() => {
    return documents.filter(doc => {
      const matchSearch = doc.name.toLowerCase().includes(searchDocQuery.toLowerCase());
      const matchCat = docCategoryFilter === 'All' || doc.category === docCategoryFilter;
      return matchSearch && matchCat;
    });
  }, [documents, searchDocQuery, docCategoryFilter]);

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) return;

    onAddAnnouncement({
      title: annTitle,
      content: annContent,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      category: annCategory,
      isImportant: annIsImportant
    });

    setAnnTitle('');
    setAnnContent('');
    setAnnCategory('Information');
    setAnnIsImportant(false);
    setShowAddAnn(false);
  };

  // Simulate file drag actions
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      simulateFileUpload(files[0].name, files[0].size);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      simulateFileUpload(files[0].name, files[0].size);
    }
  };

  const simulateFileUpload = (name: string, rawSize: number) => {
    setUploadedFileName(name);
    setUploadProgress(0);
    
    // Animate progress counting
    const interval = setInterval(() => {
      setUploadProgress((oldProgress) => {
        if (oldProgress === null) return null;
        if (oldProgress >= 100) {
          clearInterval(interval);
          
          // Complete trigger - Append and save to standard lists
          const sizeStr = rawSize > 1024 * 1025 
            ? `${(rawSize / (1024 * 1024)).toFixed(1)} Mo`
            : `${(rawSize / 1024).toFixed(0)} Ko`;

          setTimeout(() => {
            onUploadDocument({
              name,
              category: uploadCategory,
              fileSize: sizeStr || '512 Ko',
              downloadUrl: '#'
            });
            setUploadProgress(null);
            setUploadedFileName('');
          }, 400);

          return 100;
        }
        return oldProgress + 20;
      });
    }, 100);
  };

  // Category styles dictionary
  const getAnnStyles = (cat: Announcement['category']) => {
    switch(cat) {
      case 'Alerte' : return 'bg-rose-50 border-rose-200 text-rose-900';
      case 'Travaux' : return 'bg-amber-50 border-amber-200 text-amber-900';
      case 'Événement' : return 'bg-indigo-50 border-indigo-200 text-indigo-900';
      case 'Information' : return 'bg-slate-50 border-slate-200 text-slate-900';
    }
  };

  return (
    <div className="space-y-6" id="documents-module">
      
      {/* Upper sub section switchers */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Espace Documents & Affichage</h2>
          <p className="text-xs text-slate-500">Panneau d'information d'immeuble et coffre-fort numérique de copropriété</p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('announcements')}
            className={`cursor-pointer px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'announcements' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" /> Panneau des Annonces
          </button>
          <button
            onClick={() => setActiveTab('vault')}
            className={`cursor-pointer px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'vault' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> Documents & Archives
          </button>
        </div>
      </div>

      {/* RENDER ANNOUNCEMENTS TAB */}
      {activeTab === 'announcements' && (
        <div className="space-y-4" id="board-pane-ann">
          
          <div className="flex justify-between items-center bg-white p-4 border border-slate-100 rounded-2xl shadow-xs">
            <p className="text-xs text-slate-500 font-medium">Flux des communiqués récents vérifiés de la résidence</p>
            {(currentRole === 'Syndic' || currentRole === 'Conseil Syndical') && (
              <button
                onClick={() => setShowAddAnn(true)}
                className="cursor-pointer bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3.5 py-1.8 rounded-xl flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Publier une annonce
              </button>
            )}
          </div>

          <div className="space-y-4" id="announcements-list">
            {announcements.map((ann) => (
              <div key={ann.id} className={`p-5 rounded-2xl border ${getAnnStyles(ann.category)} space-y-3.5`}>
                
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase ${
                        ann.category === 'Alerte' ? 'bg-rose-150 text-rose-800' :
                        ann.category === 'Travaux' ? 'bg-amber-100 text-amber-805' :
                        ann.category === 'Événement' ? 'bg-indigo-150 text-indigo-850' :
                        'bg-slate-205 text-slate-800'
                      }`}>
                        {ann.category}
                      </span>
                      {ann.isImportant && (
                        <span className="bg-rose-600 text-white font-extrabold text-[9px] uppercase px-1.5 py-0.5 rounded animate-pulse">
                          Prio/Urgent
                        </span>
                      )}
                    </div>
                    <h4 className="font-extrabold text-slate-900 text-sm tracking-tight">{ann.title}</h4>
                  </div>

                  <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Le {ann.date}
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed font-semibold">
                  {ann.content}
                </p>

                <div className="pt-2 border-t border-slate-200/40 text-[10px] text-slate-500 font-semibold flex items-center gap-1.5 justify-between">
                  <p>Auteur : <span className="font-bold text-slate-800">{ann.authorName}</span> ({ann.authorRole})</p>
                  <span className="text-slate-400">Canal officiel d'affichage</span>
                </div>

              </div>
            ))}
          </div>

        </div>
      )}


      {/* RENDER DOCUMENTS ARCHIVE VAULT */}
      {activeTab === 'vault' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="vault-pane">
          
          {/* Left panel: File list */}
          <div className="lg:col-span-8 space-y-4">
            
            {/* Filter controls */}
            <div className="bg-white p-4 border border-slate-100 rounded-2xl shadow-xs flex flex-col md:flex-row gap-3 justify-between items-center">
              <div className="relative w-full md:w-64 text-xs font-semibold">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Rechercher par nom d'archive..."
                  value={searchDocQuery}
                  onChange={(e) => setSearchDocQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-xl"
                />
              </div>

              <div className="flex bg-slate-100 p-1 rounded-xl w-full md:w-auto overflow-x-auto text-[10px] font-extrabold whitespace-nowrap">
                {['All', 'Règlement', 'Procès-Verbal', 'Finances', 'Contrat', 'Technique'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setDocCategoryFilter(cat)}
                    className={`cursor-pointer px-2.5 py-1.5 rounded-lg transition-all ${
                      docCategoryFilter === cat ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-950'
                    }`}
                  >
                    {cat === 'All' ? 'Tous' : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid documents */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="vault-files-grid">
              {filteredDocs.length > 0 ? (
                filteredDocs.map((doc) => (
                  <div key={doc.id} className="bg-white p-4 rounded-xl border border-slate-150 hover:border-slate-350 transition-all shadow-xs flex flex-col justify-between gap-3">
                    <div className="flex gap-3 items-start">
                      <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-lg shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="space-y-0.5 truncate shrink min-w-0">
                        <h4 className="font-bold text-slate-900 text-xs truncate" title={doc.name}>
                          {doc.name}
                        </h4>
                        <p className="text-[10px] text-slate-450 font-semibold uppercase">{doc.category} • {doc.fileSize}</p>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-2.5 border-t border-slate-100 text-[10px] font-semibold">
                      <span className="text-slate-400">Publié le {doc.uploadDate}</span>
                      <a
                        href="#"
                        onClick={(e) => e.preventDefault()}
                        className="text-slate-900 hover:underline flex items-center gap-1 shrink-0 font-bold"
                      >
                        <Download className="w-3.5 h-3.5" /> Télécharger
                      </a>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center col-span-2 py-10 text-xs text-slate-400">Aucune archive ne répond aux critères.</p>
              )}
            </div>

          </div>

          {/* Right panel: Safe Emulation Drag & Drop Loader */}
          <div className="lg:col-span-4" id="document-drag-uploader">
            <div className="bg-white p-5 border border-slate-150 rounded-2xl shadow-xs space-y-4">
              <h4 className="font-bold text-slate-950 text-xs uppercase tracking-wider">Dépôt d'archives d'immeuble</h4>
              
              <div className="space-y-3.5 text-xs font-semibold text-slate-700">
                <div className="space-y-1.5">
                  <label className="block">Catégorie d'archive légale</label>
                  <select
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value as any)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg cursor-pointer"
                  >
                    <option value="Technique">Technique / Diagnostics</option>
                    <option value="Finances">Finances / Comptes</option>
                    <option value="Procès-Verbal">Procès-Verbal (PV d'AG)</option>
                    <option value="Contrat">Contrat fournisseurs</option>
                    <option value="Règlement">Règlement de copropriété</option>
                  </select>
                </div>

                {/* Simulated drag field */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition-all flex flex-col items-center justify-center cursor-pointer ${
                    dragOver 
                      ? 'border-indigo-600 bg-indigo-50/50' 
                      : 'border-slate-300 hover:border-slate-400 bg-slate-50/50'
                  }`}
                >
                  <input
                    type="file"
                    id="file-upload-input"
                    className="hidden"
                    onChange={handleFileInput}
                  />
                  <label htmlFor="file-upload-input" className="cursor-pointer space-y-2 flex flex-col items-center">
                    <UploadCloud className="w-8 h-8 text-slate-400 shrink-0" />
                    <div className="space-y-0.5">
                      <p className="text-slate-900 font-extrabold text-[11px] hover:underline">Déposez un fichier ici</p>
                      <p className="text-[10px] text-slate-500 font-normal">ou parcourez votre bibliothèque (max 10Mo)</p>
                    </div>
                  </label>
                </div>

                {/* Progress bar and simulated completions */}
                {uploadProgress !== null && (
                  <div className="bg-indigo-50 p-3.5 border border-indigo-150/40 rounded-xl space-y-2 text-xs">
                    <div className="flex justify-between items-center font-bold text-slate-800">
                      <span className="truncate">{uploadedFileName}</span>
                      <span className="font-mono text-[10px]">{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5">
                      <div 
                        className="bg-indigo-600 h-1.5 rounded-full transition-all duration-100" 
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                    <p className="text-[10px] text-indigo-700 font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 animate-spin" /> Transfert comptable sécurisé en cours...
                    </p>
                  </div>
                )}

              </div>
            </div>
          </div>

        </div>
      )}


      {/* Modal - Publier Communiqué */}
      {showAddAnn && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 text-xs font-semibold text-slate-700 animate-fade-in">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Publier un nouveau communiqué</h3>
              <button 
                onClick={() => setShowAddAnn(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePostAnnouncement} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block">Titre du communiqué</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Coupure d'eau générale"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block">Message de l'annonce</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Saisissez précisément le contenu informatif de votre annonce..."
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg focus:outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <div className="space-y-1.5 font-bold">
                  <label className="block">Type d'annonce</label>
                  <select
                    value={annCategory}
                    onChange={(e) => setAnnCategory(e.target.value as any)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg cursor-pointer"
                  >
                    <option value="Information">Information générale</option>
                    <option value="Alerte">Alerte urgente</option>
                    <option value="Travaux">Travaux programmés</option>
                    <option value="Événement">Événement vie d'immeuble</option>
                  </select>
                </div>

                <div className="pt-4 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="chk-prio"
                    checked={annIsImportant}
                    onChange={(e) => setAnnIsImportant(e.target.checked)}
                    className="w-4.5 h-4.5 accent-slate-900 rounded cursor-pointer"
                  />
                  <label htmlFor="chk-prio" className="cursor-pointer select-none">Prioritaire / Important</label>
                </div>
              </div>

              <div className="flex gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddAnn(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 py-2.5 rounded-xl font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl font-bold cursor-pointer"
                >
                  Publier au tableau
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
