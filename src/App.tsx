import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building, 
  Users, 
  Wallet, 
  AlertTriangle, 
  Vote, 
  Megaphone, 
  Briefcase,
  HelpCircle,
  Sparkles,
  Info,
  Menu,
  X,
  Building2,
  Lock
} from 'lucide-react';

import { CoOwner, Lot, Expense, Incident, AssemblyMeeting, Announcement, BuildingDocument, Resolution } from './types';
import { 
  mockCoOwners, 
  mockLots, 
  mockExpenses, 
  mockIncidents, 
  mockMeetings, 
  mockAnnouncements, 
  mockDocuments 
} from './data/mockData';

// import Subcomponents
import Dashboard from './components/Dashboard';
import LotsDirectory from './components/LotsDirectory';
import Finances from './components/Finances';
import Incidents from './components/Incidents';
import AssemblyMeetings from './components/AssemblyMeetings';
import DocumentsFeed from './components/DocumentsFeed';
import AIAssistant from './components/AIAssistant';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Persistence States synced with localStorage
  const [coOwners, setCoOwners] = useState<CoOwner[]>(() => {
    const local = localStorage.getItem('syndichub_coowners');
    return local ? JSON.parse(local) : mockCoOwners;
  });

  const [lots, setLots] = useState<Lot[]>(() => {
    const local = localStorage.getItem('syndichub_lots');
    return local ? JSON.parse(local) : mockLots;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const local = localStorage.getItem('syndichub_expenses');
    return local ? JSON.parse(local) : mockExpenses;
  });

  const [incidents, setIncidents] = useState<Incident[]>(() => {
    const local = localStorage.getItem('syndichub_incidents');
    return local ? JSON.parse(local) : mockIncidents;
  });

  const [meetings, setMeetings] = useState<AssemblyMeeting[]>(() => {
    const local = localStorage.getItem('syndichub_meetings');
    return local ? JSON.parse(local) : mockMeetings;
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const local = localStorage.getItem('syndichub_announcements');
    return local ? JSON.parse(local) : mockAnnouncements;
  });

  const [documents, setDocuments] = useState<BuildingDocument[]>(() => {
    const local = localStorage.getItem('syndichub_documents');
    return local ? JSON.parse(local) : mockDocuments;
  });

  // Persona/Simulation states
  const [currentUserId, setCurrentUserId] = useState<string>('co-2'); // defaults to Marie Laurent (Conseil Syndical)

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('syndichub_coowners', JSON.stringify(coOwners));
  }, [coOwners]);

  useEffect(() => {
    localStorage.setItem('syndichub_lots', JSON.stringify(lots));
  }, [lots]);

  useEffect(() => {
    localStorage.setItem('syndichub_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('syndichub_incidents', JSON.stringify(incidents));
  }, [incidents]);

  useEffect(() => {
    localStorage.setItem('syndichub_meetings', JSON.stringify(meetings));
  }, [meetings]);

  useEffect(() => {
    localStorage.setItem('syndichub_announcements', JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem('syndichub_documents', JSON.stringify(documents));
  }, [documents]);

  // Derive active logged-in persona object
  const currentUser = useMemo(() => {
    return coOwners.find(co => co.id === currentUserId) || coOwners[0];
  }, [coOwners, currentUserId]);

  const currentRole = useMemo(() => {
    return currentUser.role;
  }, [currentUser]);

  // STATE WRITE HANDLERS (Business logic changes)

  const handleAddCoOwner = (newCo: Omit<CoOwner, 'id'>) => {
    const created: CoOwner = {
      ...newCo,
      id: `co-${Date.now()}`
    };
    setCoOwners(prev => [...prev, created]);
  };

  const handleAddLot = (newLot: Omit<Lot, 'id'>) => {
    const created: Lot = {
      ...newLot,
      id: `lot-${Date.now()}`
    };
    setLots(prev => [...prev, created]);
  };

  const handleAddExpense = (newExp: Omit<Expense, 'id'>) => {
    const created: Expense = {
      ...newExp,
      id: `exp-${Date.now()}`
    };
    setExpenses(prev => [...prev, created]);
  };

  const handleReportIncident = (newInc: Omit<Incident, 'id' | 'dateCreated' | 'comments'>) => {
    const created: Incident = {
      ...newInc,
      id: `inc-${Date.now()}`,
      dateCreated: new Date().toISOString().substring(0, 10),
      comments: []
    };
    setIncidents(prev => [...prev, created]);
    setCurrentTab('incidents'); // auto navigate
  };

  const handleUpdateIncidentStatus = (
    id: string, 
    status: Incident['status'], 
    contractorName?: string, 
    contractorQuote?: number
  ) => {
    setIncidents(prev => prev.map(inc => {
      if (inc.id === id) {
        const updated = { ...inc, status };
        if (contractorName) updated.contractorName = contractorName;
        if (contractorQuote) updated.contractorQuote = contractorQuote;
        
        // Push an automatic administrative event comment indicating status change
        const adminComment = {
          id: `c-adm-${Date.now()}`,
          authorName: 'Réseau Automatisation',
          authorRole: 'Syndic SaaS',
          content: `Le statut de l'incident a été mis à jour par la gestion de copropriété : ${status}.${
            contractorQuote ? ` Artisan désigné : ${contractorName} pour un devis de ${contractorQuote}€ TTC.` : ''
          }`,
          date: new Date().toLocaleDateString('fr-FR')
        };
        updated.comments = [...updated.comments, adminComment];
        return updated;
      }
      return inc;
    }));
  };

  const handleAddComment = (incidentId: string, content: string) => {
    setIncidents(prev => prev.map(inc => {
      if (inc.id === incidentId) {
        const newComm = {
          id: `c-user-${Date.now()}`,
          authorName: currentUser.name,
          authorRole: currentUser.role,
          content,
          date: new Date().toLocaleDateString('fr-FR')
        };
        return {
          ...inc,
          comments: [...inc.comments, newComm]
        };
      }
      return inc;
    }));
  };

  const handleAddResolution = (meetingId: string, resolution: Omit<Resolution, 'id' | 'status' | 'votes'>) => {
    setMeetings(prev => prev.map(meet => {
      if (meet.id === meetingId) {
        const created: Resolution = {
          ...resolution,
          id: `res-${Date.now()}`,
          status: 'En cours',
          votes: []
        };
        return {
          ...meet,
          resolutions: [...meet.resolutions, created]
        };
      }
      return meet;
    }));
  };

  const handleCastVote = (
    meetingId: string, 
    resolutionId: string, 
    vote: 'Pour' | 'Contre' | 'Abstention',
    userTantiemes: number
  ) => {
    setMeetings(prev => prev.map(meet => {
      if (meet.id === meetingId) {
        const updatedResolutions = meet.resolutions.map(res => {
          if (res.id === resolutionId) {
            // Check if user already voted in this list
            const alreadyVotedList = res.votes.filter(vt => vt.coOwnerId !== currentUser.id);
            const userVoteEntry = {
              coOwnerId: currentUser.id,
              coOwnerName: currentUser.name,
              vote,
              tantiemes: userTantiemes
            };
            
            const freshVotes = [...alreadyVotedList, userVoteEntry];
            
            // Re-calculate resolution status based on new votes pro-rata
            // Sum "Pour" tantièmes
            const pourTantiemes = freshVotes.filter(v => v.vote === 'Pour').reduce((sum, v) => sum + v.tantiemes, 0);
            const isApproved = pourTantiemes >= res.tantiemesRequired;

            return {
              ...res,
              votes: freshVotes,
              status: isApproved ? 'Adoptée' as const : 'En cours' as const
            };
          }
          return res;
        });

        return {
          ...meet,
          resolutions: updatedResolutions
        };
      }
      return meet;
    }));
  };

  const handleAddAnnouncement = (newAnn: Omit<Announcement, 'id' | 'date'>) => {
    const created: Announcement = {
      ...newAnn,
      id: `ann-${Date.now()}`,
      date: new Date().toLocaleDateString('fr-FR')
    };
    setAnnouncements(prev => [created, ...prev]);
  };

  const handleUploadDocument = (newDoc: Omit<BuildingDocument, 'id' | 'uploadDate'>) => {
    const created: BuildingDocument = {
      ...newDoc,
      id: `doc-${Date.now()}`,
      uploadDate: new Date().toLocaleDateString('fr-FR')
    };
    setDocuments(prev => [created, ...prev]);
  };

  // Helper trigger shortcuts from child components
  const openReportIncident = () => {
    setCurrentTab('incidents');
  };

  const openAddExpense = () => {
    setCurrentTab('finances');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-blue-100 flex flex-col font-sans" id="applet-viewport">
      
      {/* SaaS Global Simulation Ribbon Picker */}
      <div className="bg-slate-950/80 backdrop-blur-md border-b border-white/10 py-2.5 px-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-300 gap-3 relative z-40">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
          <p className="font-semibold text-slate-100">Simulateur de Portails Copropriété :</p>
        </div>
        
        {/* Switch Persona drop-downs */}
        <div className="flex items-center gap-2">
          <span className="text-slate-350 font-medium">Visionnage d'interface en qualité de :</span>
          <select 
            value={currentUserId}
            onChange={(e) => setCurrentUserId(e.target.value)}
            className="bg-white/10 hover:bg-white/15 text-white font-extrabold px-3 py-1.5 rounded-lg border border-white/20 text-xs cursor-pointer focus:outline-none backdrop-blur-sm transition-all"
            id="user-persona-simulator-select"
          >
            {coOwners.map((co) => (
              <option key={co.id} value={co.id} className="bg-slate-900 text-slate-100">
                {co.name} ({co.role})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main SaaS Frame */}
      <div className="flex flex-1 relative">
        
        {/* Left Side Navigation Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 glass-sidebar shrink-0 p-5 space-y-6" id="dashboard-sidebar">
          {/* Building Title block */}
          <div className="flex items-center gap-3 pb-4 border-b border-white/30">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 text-white">
              <Building2 className="w-5.5 h-5.5 shrink-0" />
            </div>
            <div className="text-left shrink min-w-0">
              <h2 className="font-bold text-indigo-950 text-base tracking-tight truncate">Les Pins Bleus</h2>
              <p className="text-[10px] text-indigo-700 font-extrabold uppercase tracking-wider">Syndic Interactif</p>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 space-y-1.5 text-xs font-bold text-slate-650">
            <button
              onClick={() => setCurrentTab('dashboard')}
              className={`w-full text-left px-4.5 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-3 ${
                currentTab === 'dashboard' 
                  ? 'bg-indigo-600/10 text-indigo-750 border-l-2 border-indigo-600 font-semibold shadow-xs' 
                  : 'hover:bg-white/40 hover:text-slate-900 text-slate-600'
              }`}
            >
              <Building className="w-4 h-4 shrink-0" /> Tableau de Bord
            </button>

            <button
              onClick={() => setCurrentTab('directory')}
              className={`w-full text-left px-4.5 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-3 ${
                currentTab === 'directory' 
                  ? 'bg-indigo-600/10 text-indigo-750 border-l-2 border-indigo-600 font-semibold shadow-xs' 
                  : 'hover:bg-white/40 hover:text-slate-900 text-slate-600'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" /> Lots & Copropriétaires
            </button>

            <button
              onClick={() => setCurrentTab('finances')}
              className={`w-full text-left px-4.5 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-3 ${
                currentTab === 'finances' 
                  ? 'bg-indigo-600/10 text-indigo-750 border-l-2 border-indigo-600 font-semibold shadow-xs' 
                  : 'hover:bg-white/40 hover:text-slate-900 text-slate-600'
              }`}
            >
              <Wallet className="w-4 h-4 shrink-0" /> Finances & Charges
            </button>

            <button
              onClick={() => setCurrentTab('incidents')}
              className={`w-full text-left px-4.5 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-3 ${
                currentTab === 'incidents' 
                  ? 'bg-indigo-600/10 text-indigo-750 border-l-2 border-indigo-600 font-semibold shadow-xs' 
                  : 'hover:bg-white/40 hover:text-slate-900 text-slate-600'
              }`}
            >
              <AlertTriangle className="w-4 h-4 shrink-0" /> Incidents & Travaux
            </button>

            <button
              onClick={() => setCurrentTab('assemblee')}
              className={`w-full text-left px-4.5 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-3 ${
                currentTab === 'assemblee' 
                  ? 'bg-indigo-600/10 text-indigo-750 border-l-2 border-indigo-600 font-semibold shadow-xs' 
                  : 'hover:bg-white/40 hover:text-slate-900 text-slate-600'
              }`}
            >
              <Vote className="w-4 h-4 shrink-0" /> Assemblées & Votes
            </button>

            <button
              onClick={() => setCurrentTab('documents')}
              className={`w-full text-left px-4.5 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-3 ${
                currentTab === 'documents' 
                  ? 'bg-indigo-600/10 text-indigo-750 border-l-2 border-indigo-600 font-semibold shadow-xs' 
                  : 'hover:bg-white/40 hover:text-slate-900 text-slate-600'
              }`}
            >
              <Megaphone className="w-4 h-4 shrink-0" /> Annonces & Documents
            </button>
          </nav>

          {/* Quick legal Footer */}
          <div className="pt-4 border-t border-white/30 text-[10px] text-slate-500 font-semibold space-y-1 text-left">
            <p className="flex items-center gap-1.5 text-indigo-600">
              <Sparkles className="w-3.5 h-3.5 shrink-0" /> <span>Cabinet Lemans • Syndic</span>
            </p>
            <p>Pins Bleus • Copropriétaires</p>
          </div>
        </aside>

        {/* Mobile menu button and navbar */}
        <div className="lg:hidden fixed bottom-6 left-6 z-50">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="cursor-pointer bg-slate-950 text-white p-3.5 rounded-full shadow-2xl border border-slate-800"
            id="mobile-navigation-trigger-btn"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile navigational drop cabinet drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
            <div className="absolute bottom-20 left-6 right-6 bg-white rounded-2xl p-5 shadow-2xl border border-slate-150 text-xs font-bold space-y-2 text-slate-700 max-w-sm">
              <p className="text-[10px] uppercase text-slate-450 font-black tracking-normal pb-1 border-b border-slate-100">Navigation Copromanager</p>
              
              <button
                onClick={() => { setCurrentTab('dashboard'); setMobileMenuOpen(false); }}
                className={`w-full text-left p-3.5 rounded-xl flex items-center gap-3 ${currentTab === 'dashboard' ? 'bg-slate-950 text-white' : 'hover:bg-slate-100'}`}
              >
                <Building className="w-4 h-4 shrink-0" /> Tableau de Bord
              </button>

              <button
                onClick={() => { setCurrentTab('directory'); setMobileMenuOpen(false); }}
                className={`w-full text-left p-3.5 rounded-xl flex items-center gap-3 ${currentTab === 'directory' ? 'bg-slate-950 text-white' : 'hover:bg-slate-100'}`}
              >
                <Users className="w-4 h-4 shrink-0" /> Lots & Copropriétaires
              </button>

              <button
                onClick={() => { setCurrentTab('finances'); setMobileMenuOpen(false); }}
                className={`w-full text-left p-3.5 rounded-xl flex items-center gap-3 ${currentTab === 'finances' ? 'bg-slate-950 text-white' : 'hover:bg-slate-100'}`}
              >
                <Wallet className="w-4 h-4 shrink-0" /> Finances & Charges
              </button>

              <button
                onClick={() => { setCurrentTab('incidents'); setMobileMenuOpen(false); }}
                className={`w-full text-left p-3.5 rounded-xl flex items-center gap-3 ${currentTab === 'incidents' ? 'bg-slate-950 text-white' : 'hover:bg-slate-100'}`}
              >
                <AlertTriangle className="w-4 h-4 shrink-0" /> Incidents & Travaux
              </button>

              <button
                onClick={() => { setCurrentTab('assemblee'); setMobileMenuOpen(false); }}
                className={`w-full text-left p-3.5 rounded-xl flex items-center gap-3 ${currentTab === 'assemblee' ? 'bg-slate-950 text-white' : 'hover:bg-slate-100'}`}
              >
                <Vote className="w-4 h-4 shrink-0" /> Assemblées & Votes
              </button>

              <button
                onClick={() => { setCurrentTab('documents'); setMobileMenuOpen(false); }}
                className={`w-full text-left p-3.5 rounded-xl flex items-center gap-3 ${currentTab === 'documents' ? 'bg-slate-950 text-white' : 'hover:bg-slate-100'}`}
              >
                <Megaphone className="w-4 h-4 shrink-0" /> Annonces & Documents
              </button>
            </div>
          </div>
        )}

        {/* Core Main View Container Panel */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto w-full max-w-7xl mx-auto space-y-6">
          
          {/* Active Tab Router */}
          {currentTab === 'dashboard' && (
            <Dashboard 
              currentRole={currentRole}
              currentUser={currentUser}
              coOwners={coOwners}
              lots={lots}
              expenses={expenses}
              incidents={incidents}
              meetings={meetings}
              announcements={announcements}
              onNavigate={setCurrentTab}
              onOpenReportIncident={openReportIncident}
              onOpenAddExpense={openAddExpense}
            />
          )}

          {currentTab === 'directory' && (
            <LotsDirectory 
              currentRole={currentRole}
              coOwners={coOwners}
              lots={lots}
              onAddCoOwner={handleAddCoOwner}
              onAddLot={handleAddLot}
            />
          )}

          {currentTab === 'finances' && (
            <Finances 
              currentRole={currentRole}
              currentUser={currentUser}
              coOwners={coOwners}
              lots={lots}
              expenses={expenses}
              onAddExpense={handleAddExpense}
            />
          )}

          {currentTab === 'incidents' && (
            <Incidents 
              currentRole={currentRole}
              currentUser={currentUser}
              coOwners={coOwners}
              incidents={incidents}
              onReportIncident={handleReportIncident}
              onUpdateIncidentStatus={handleUpdateIncidentStatus}
              onAddComment={handleAddComment}
            />
          )}

          {currentTab === 'assemblee' && (
            <AssemblyMeetings 
              currentRole={currentRole}
              currentUser={currentUser}
              coOwners={coOwners}
              lots={lots}
              meetings={meetings}
              onAddResolution={handleAddResolution}
              onCastVote={handleCastVote}
            />
          )}

          {currentTab === 'documents' && (
            <DocumentsFeed 
              currentRole={currentRole}
              currentUser={currentUser}
              announcements={announcements}
              documents={documents}
              onAddAnnouncement={handleAddAnnouncement}
              onUploadDocument={handleUploadDocument}
            />
          )}

        </main>
      </div>

      {/* Floating Artificial Intelligence Copropriété bylaws bot helper */}
      <AIAssistant />

    </div>
  );
}
