export type LotType = 'Appartement' | 'Parking' | 'Cave' | 'Local commercial';

export interface Lot {
  id: string;
  number: string;
  type: LotType;
  building: string;
  floor: string;
  surface: number; // in m²
  tantiemes: number; // share of ownership, e.g., 45 / 1000
  coOwnerId: string;
}

export interface CoOwner {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'Copropriétaire' | 'Conseil Syndical' | 'Syndic';
  avatar?: string;
  joinedDate: string;
}

export type ExpenseCategory = 'Énergie' | 'Maintenance' | 'Assurance' | 'Administration' | 'Travaux' | 'Eau' | 'Nettoyage';

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  status: 'Payé' | 'En attente' | 'Approuvé';
  invoiceRef?: string;
}

export type IncidentCategory = 'Ascenseur' | 'Plomberie' | 'Électricité' | 'Gros oeuvre' | 'Espaces communs' | 'Sécurité' | 'Autre';
export type IncidentStatus = 'Signalé' | 'Diagnostic' | 'Devis reçu' | 'Planifié' | 'En cours' | 'Résolu';
export type IncidentSeverity = 'Basse' | 'Moyenne' | 'Élevée' | 'Critique';

export interface Incident {
  id: string;
  title: string;
  description: string;
  reporterId: string;
  dateCreated: string;
  status: IncidentStatus;
  severity: IncidentSeverity;
  category: IncidentCategory;
  location: string; // e.g. "Hall d'entrée Bâtiment B"
  contractorName?: string;
  contractorQuote?: number;
  comments: Comment[];
}

export interface Comment {
  id: string;
  authorName: string;
  authorRole: string;
  content: string;
  date: string;
}

export interface Resolution {
  id: string;
  title: string;
  description: string;
  category: string;
  budget?: number;
  tantiemesRequired: number; // e.g., 501 for absolute majority
  status: 'En cours' | 'Adoptée' | 'Rejetée';
  votes: {
    coOwnerId: string;
    coOwnerName: string;
    vote: 'Pour' | 'Contre' | 'Abstention';
    tantiemes: number;
  }[];
}

export interface AssemblyMeeting {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  status: 'Planifiée' | 'En cours' | 'Terminée';
  description: string;
  resolutions: Resolution[];
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  authorName: string;
  authorRole: string;
  date: string;
  category: 'Alerte' | 'Information' | 'Travaux' | 'Événement';
  isImportant?: boolean;
}

export interface BuildingDocument {
  id: string;
  name: string;
  category: 'Règlement' | 'Procès-Verbal' | 'Finances' | 'Contrat' | 'Technique';
  uploadDate: string;
  fileSize: string;
  downloadUrl: string;
}

export interface BuildingStats {
  totalLots: number;
  totalTantiemes: number; // usually 1000 or 10000
  totalCoOwners: number;
  currentReserve: number; // cash reserve in €
  annualBudget: number; // annual budget in €
  collectedFeesYTD: number; // collected fees year-to-date in €
  openIncidentsCount: number;
}
