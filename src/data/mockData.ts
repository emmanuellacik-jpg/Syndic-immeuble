import { Lot, CoOwner, Expense, Incident, AssemblyMeeting, Announcement, BuildingDocument, BuildingStats } from '../types';

export const mockCoOwners: CoOwner[] = [
  {
    id: 'co-1',
    name: 'Jean-Pierre Dubois',
    email: 'jp.dubois@example.com',
    phone: '06 12 34 56 78',
    role: 'Copropriétaire',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    joinedDate: '15/04/2018',
  },
  {
    id: 'co-2',
    name: 'Marie Laurent',
    email: 'm.laurent@example.com',
    phone: '06 98 76 54 32',
    role: 'Conseil Syndical',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    joinedDate: '12/10/2019',
  },
  {
    id: 'co-3',
    name: 'Thomas Garcia',
    email: 't.garcia@example.com',
    phone: '06 45 67 89 01',
    role: 'Copropriétaire',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    joinedDate: '01/09/2021',
  },
  {
    id: 'co-4',
    name: 'Sophie Mercier',
    email: 's.mercier@example.com',
    phone: '06 23 45 67 89',
    role: 'Conseil Syndical',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    joinedDate: '20/03/2017',
  },
  {
    id: 'co-5',
    name: 'Marc-Antoine de Rochefort',
    email: 'ma.rochefort@example.com',
    phone: '07 11 22 33 44',
    role: 'Copropriétaire',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    joinedDate: '14/11/2020',
  },
  {
    id: 'co-6',
    name: 'SARL Boulangerie Dufour',
    email: 'contact@boulangerie-dufour.fr',
    phone: '04 93 44 55 66',
    role: 'Copropriétaire',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
    joinedDate: '01/02/2015',
  },
  {
    id: 'syndic-1',
    name: 'Cabinet Lemans & Associés',
    email: 'contact@lemans-syndic.com',
    phone: '01 44 55 66 77',
    role: 'Syndic',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    joinedDate: '10/01/2014',
  },
];

export const mockLots: Lot[] = [
  { id: 'lot-1', number: 'Lot 1', type: 'Appartement', building: 'A', floor: 'RDC', surface: 68, tantiemes: 100, coOwnerId: 'co-1' },
  { id: 'lot-2', number: 'Lot 2', type: 'Appartement', building: 'A', floor: '1er', surface: 72, tantiemes: 100, coOwnerId: 'co-2' },
  { id: 'lot-3', number: 'Lot 3', type: 'Appartement', building: 'A', floor: '2ème', surface: 95, tantiemes: 140, coOwnerId: 'co-3' },
  { id: 'lot-4', number: 'Lot 4', type: 'Appartement', building: 'B', floor: '1er', surface: 85, tantiemes: 130, coOwnerId: 'co-4' },
  { id: 'lot-5', number: 'Lot 5', type: 'Appartement', building: 'B', floor: 'Penthouse', surface: 165, tantiemes: 240, coOwnerId: 'co-5' },
  { id: 'lot-6', number: 'Lot 6', type: 'Local commercial', building: 'A', floor: 'RDC', surface: 120, tantiemes: 170, coOwnerId: 'co-6' },
  
  { id: 'lot-7', number: 'Lot 101', type: 'Parking', building: 'Souterrain', floor: '-1', surface: 12, tantiemes: 20, coOwnerId: 'co-1' },
  { id: 'lot-8', number: 'Lot 102', type: 'Parking', building: 'Souterrain', floor: '-1', surface: 12, tantiemes: 20, coOwnerId: 'co-2' },
  { id: 'lot-9', number: 'Lot 103', type: 'Parking', building: 'Souterrain', floor: '-1', surface: 12, tantiemes: 20, coOwnerId: 'co-3' },
  { id: 'lot-10', number: 'Lot 104', type: 'Parking', building: 'Souterrain', floor: '-1', surface: 12, tantiemes: 20, coOwnerId: 'co-4' },
  
  { id: 'lot-11', number: 'Lot 201', type: 'Cave', building: 'Sous-sol', floor: '-1', surface: 5, tantiemes: 10, coOwnerId: 'co-1' },
  { id: 'lot-12', number: 'Lot 202', type: 'Cave', building: 'Sous-sol', floor: '-1', surface: 5, tantiemes: 10, coOwnerId: 'co-2' },
  { id: 'lot-13', number: 'Lot 203', type: 'Cave', building: 'Sous-sol', floor: '-1', surface: 5, tantiemes: 10, coOwnerId: 'co-3' },
  { id: 'lot-14', number: 'Lot 204', type: 'Cave', building: 'Sous-sol', floor: '-1', surface: 5, tantiemes: 10, coOwnerId: 'co-4' },
];

export const mockExpenses: Expense[] = [
  { id: 'exp-1', title: 'Facture Électricité Communs - T1', category: 'Énergie', amount: 1450, date: '2026-03-10', status: 'Payé', invoiceRef: 'FAC-2026-009' },
  { id: 'exp-2', title: 'Maintenance annuelle Ascenseur Bât A', category: 'Maintenance', amount: 840, date: '2026-04-02', status: 'Payé', invoiceRef: 'FAC-2026-015' },
  { id: 'exp-3', title: 'Assurance Multirisque Immeuble 2026', category: 'Assurance', amount: 3200, date: '2026-01-15', status: 'Payé', invoiceRef: 'FAC-2026-001' },
  { id: 'exp-4', title: 'Frais de gestion Syndic - Consommables', category: 'Administration', amount: 380, date: '2026-05-18', status: 'Payé', invoiceRef: 'FAC-2026-042' },
  { id: 'exp-5', title: 'Contrat d\'entretien des Espaces Verts - T2', category: 'Maintenance', amount: 1200, date: '2026-06-01', status: 'Payé', invoiceRef: 'FAC-2026-056' },
  { id: 'exp-6', title: 'Facture d\'Eau Générale - Provision T1', category: 'Eau', amount: 2150, date: '2026-03-20', status: 'Payé', invoiceRef: 'FAC-2026-011' },
  { id: 'exp-7', title: 'Nettoyage des parties communes - Mai', category: 'Nettoyage', amount: 650, date: '2026-05-31', status: 'Payé', invoiceRef: 'FAC-2026-051' },
  { id: 'exp-8', title: 'Travaux d\'étanchéité terrasse Bât B (Acompte)', category: 'Travaux', amount: 4500, date: '2026-06-10', status: 'En attente', invoiceRef: 'DEV-2026-004' },
  { id: 'exp-9', title: 'Remplacement ampoules LED Couloir T2', category: 'Maintenance', amount: 125, date: '2026-06-12', status: 'Approuvé', invoiceRef: 'FAC-2026-077' },
];

export const mockIncidents: Incident[] = [
  {
    id: 'inc-1',
    title: 'Panne d\'ascenseur Bâtiment A',
    description: 'L\'ascenseur est bloqué au 2ème étage avec un message d\'erreur de sécurité. Diagnostic requis.',
    reporterId: 'co-2', // Marie Laurent
    dateCreated: '2026-06-08',
    status: 'Devis reçu',
    severity: 'Élevée',
    category: 'Ascenseur',
    location: 'Bâtiment A, 2ème étage',
    contractorName: 'Otis Elevators France',
    contractorQuote: 620,
    comments: [
      { id: 'c-1', authorName: 'Marie Laurent', authorRole: 'Conseil Syndical', content: 'Le technicien est passé, la carte mère de contrôle doit être remplacée. J\'attend le devis formel.', date: '2026-06-09' },
      { id: 'c-2', authorName: 'Cabinet Lemans & Associés', authorRole: 'Syndic', content: 'Devis reçu d\'un montant de 620 € TTC. J\'envoie au conseil syndical pour l\'approbation.', date: '2026-06-11' }
    ]
  },
  {
    id: 'inc-2',
    title: 'Fuite d\'eau colonne générale',
    description: 'Trace d\'humidité importante sur le plafond du couloir commun du 1er étage près de la gaine technique.',
    reporterId: 'co-1', // Jean-Pierre Dubois
    dateCreated: '2026-06-11',
    status: 'En cours',
    severity: 'Critique',
    category: 'Plomberie',
    location: 'Bâtiment A, Couloir commun 1er étage',
    contractorName: 'Plomberie Express Riviera',
    contractorQuote: 950,
    comments: [
      { id: 'c-3', authorName: 'Jean-Pierre Dubois', authorRole: 'Copropriétaire', content: 'L\'infiltration s\'agrandit rapidement. Risque de dégâts matériels sur le plâtre.', date: '2026-06-11' },
      { id: 'c-4', authorName: 'Cabinet Lemans & Associés', authorRole: 'Syndic', content: 'Ordre de service d\'urgence envoyé à Plomberie Express. Intervention planifiée aujourd\'hui à 14h.', date: '2026-06-12' }
    ]
  },
  {
    id: 'inc-3',
    title: 'Serrure porte de hall cassée',
    description: 'La ventouse magnétique ne s\'enclenche plus correctement, permettant une ouverture sans badge.',
    reporterId: 'co-4', // Sophie Mercier
    dateCreated: '2026-06-01',
    status: 'Résolu',
    severity: 'Élevée',
    category: 'Sécurité',
    location: 'Bâtiment B, Hall d\'entrée principal',
    contractorName: 'Serrurerie Niçoise',
    contractorQuote: 245,
    comments: [
      { id: 'c-5', authorName: 'Sophie Mercier', authorRole: 'Conseil Syndical', content: 'L\'accès est sécurisé temporairement.', date: '2026-06-02' },
      { id: 'c-6', authorName: 'Cabinet Lemans & Associés', authorRole: 'Syndic', content: 'Serrurier intervenu. Le digicode et le pistolet magnétique ont été testés et réparés.', date: '2026-06-04' }
    ]
  },
  {
    id: 'inc-4',
    title: 'Éclairage parking clignotant',
    description: 'Deux rampes néon clignotent de manière agaçante dans l\'allée centrale du parking sous-sol.',
    reporterId: 'co-3', // Thomas Garcia
    dateCreated: '2026-06-12',
    status: 'Signalé',
    severity: 'Basse',
    category: 'Électricité',
    location: 'Parking Souterrain, Allée centrale',
    comments: []
  },
];

export const mockMeetings: AssemblyMeeting[] = [
  {
    id: 'meet-1',
    title: 'Assemblée Générale Ordinaire Annuelle 2026',
    date: '2026-06-25',
    time: '18:30',
    location: 'Salle Municipale Europe ou Visioconférence',
    status: 'Planifiée',
    description: 'Rapport annuel du syndic, approbation des comptes 2025, vote du budget prévisionnel 2027 et renouvellement du mandat du conseil syndical.',
    resolutions: [
      {
        id: 'res-1',
        title: 'Approbation des comptes de l\'exercice clos en 2025',
        description: 'Approbation des dépenses réelles de l\'année 2025 d\'un montant total de 14,850.00 € conforme au grand livre comptable.',
        category: 'Finances',
        tantiemesRequired: 501, // Absolute majority (50% + 1 vote)
        status: 'En cours',
        votes: [
          { coOwnerId: 'co-2', coOwnerName: 'Marie Laurent', vote: 'Pour', tantiemes: 120 }, // Apt 2 + PK + Cave
          { coOwnerId: 'co-4', coOwnerName: 'Sophie Mercier', vote: 'Pour', tantiemes: 150 }, // Apt 4 + PK + Cave
        ]
      },
      {
        id: 'res-2',
        title: 'Mandat de ravalement de la façade Sud',
        description: 'Sélection de l\'entreprise "Azur Façade" pour les travaux de peinture hydrofuge de la façade Sud. Budget estimatif : 18 500 € répartis sur 3 appels trimestriels.',
        category: 'Travaux',
        budget: 18500,
        tantiemesRequired: 667, // Double majority (Art 26 - 2/3)
        status: 'En cours',
        votes: [
          { coOwnerId: 'co-2', coOwnerName: 'Marie Laurent', vote: 'Pour', tantiemes: 120 },
          { coOwnerId: 'co-4', coOwnerName: 'Sophie Mercier', vote: 'Abstention', tantiemes: 150 },
          { coOwnerId: 'co-5', coOwnerName: 'Marc-Antoine de Rochefort', vote: 'Contre', tantiemes: 240 },
        ]
      },
      {
        id: 'res-3',
        title: 'Remplacement de la porte d\'accès du parking souterrain',
        description: 'Remplacement de la barrière automatique vieillissante par un modèle blindé télescopique pour limiter les intrusions constatées.',
        category: 'Sécurité',
        budget: 4200,
        tantiemesRequired: 501,
        status: 'En cours',
        votes: [
          { coOwnerId: 'co-2', coOwnerName: 'Marie Laurent', vote: 'Pour', tantiemes: 120 },
          { coOwnerId: 'co-4', coOwnerName: 'Sophie Mercier', vote: 'Pour', tantiemes: 150 },
          { coOwnerId: 'co-1', coOwnerName: 'Jean-Pierre Dubois', vote: 'Pour', tantiemes: 130 },
        ]
      }
    ]
  },
  {
    id: 'meet-2',
    title: 'Assemblée Générale Ordinaire 2025',
    date: '2025-06-20',
    time: '18:00',
    location: 'Visioconférence Google Meet',
    status: 'Terminée',
    description: 'Assemblée générale ordinaire portant sur les comptes de l\'exercice 2024.',
    resolutions: [
      {
        id: 'res-past-1',
        title: 'Approbation des comptes 2024',
        description: 'Approbation des charges réelles de l\'année 2024.',
        category: 'Finances',
        tantiemesRequired: 501,
        status: 'Adoptée',
        votes: [
          { coOwnerId: 'co-1', coOwnerName: 'Jean-Pierre Dubois', vote: 'Pour', tantiemes: 130 },
          { coOwnerId: 'co-2', coOwnerName: 'Marie Laurent', vote: 'Pour', tantiemes: 120 },
          { coOwnerId: 'co-3', coOwnerName: 'Thomas Garcia', vote: 'Pour', tantiemes: 170 },
          { coOwnerId: 'co-4', coOwnerName: 'Sophie Mercier', vote: 'Pour', tantiemes: 150 },
          { coOwnerId: 'co-5', coOwnerName: 'Marc-Antoine de Rochefort', vote: 'Contre', tantiemes: 240 },
          { coOwnerId: 'co-6', coOwnerName: 'Paul Dufour', vote: 'Pour', tantiemes: 170 },
        ]
      }
    ]
  }
];

export const mockAnnouncements: Announcement[] = [
  {
    id: 'ann-1',
    title: 'Coupure d\'eau générale pour travaux',
    content: 'Une coupure générale d\'eau aura lieu le Mardi 16 Juin de 09h00 à 12h00 afin de permettre à l\'entreprise Plomberie Express Riviera de colmater l\'infiltration signalée sur la colonne générale de l\'immeuble A. Merci de prendre vos dispositions.',
    authorName: 'Cabinet Lemans & Associés',
    authorRole: 'Syndic',
    date: '2026-06-12',
    category: 'Travaux',
    isImportant: true,
  },
  {
    id: 'ann-2',
    title: 'Installation de bacs de compostage',
    content: 'Suite à l\'accord de la copropriété lors de la précédente assemblée, deux composteurs en bois seront installés dans le jardin commun ce Samedi à partir de 14h. Toute aide est la bienvenue pour le montage ! Un petit pot de l\'amitié suivra.',
    authorName: 'Marie Laurent',
    authorRole: 'Conseil Syndical',
    date: '2026-06-10',
    category: 'Information',
    isImportant: false,
  },
  {
    id: 'ann-3',
    title: 'Diagnostic de performance énergétique collectif (DPE)',
    content: 'Le technicien du cabinet ADI passera dans l\'ensemble des parties communes et effectuera des relevés par échantillonnage dans les lots le 22 Juin prochain. Merci de lui laisser l\'accès ou de confier vos clés au conseil syndical en cas d\'absence.',
    authorName: 'Cabinet Lemans & Associés',
    authorRole: 'Syndic',
    date: '2026-06-05',
    category: 'Travaux',
    isImportant: false,
  },
];

export const mockDocuments: BuildingDocument[] = [
  {
    id: 'doc-1',
    name: 'Reglement_Copropriete_Pins_Bleus.pdf',
    category: 'Règlement',
    uploadDate: '2015-02-10',
    fileSize: '4.8 Mo',
    downloadUrl: '#'
  },
  {
    id: 'doc-2',
    name: 'Carnet_Entretien_Immeuble.pdf',
    category: 'Technique',
    uploadDate: '2026-01-20',
    fileSize: '1.2 Mo',
    downloadUrl: '#'
  },
  {
    id: 'doc-3',
    name: 'PV_Assemblee_Generale_2025.pdf',
    category: 'Procès-Verbal',
    uploadDate: '2025-06-25',
    fileSize: '750 Ko',
    downloadUrl: '#'
  },
  {
    id: 'doc-4',
    name: 'Budget_Previsionnel_Approuve_2026.pdf',
    category: 'Finances',
    uploadDate: '2026-01-05',
    fileSize: '950 Ko',
    downloadUrl: '#'
  },
  {
    id: 'doc-5',
    name: 'Diagnostic_Plomb_Amiante_Communs.pdf',
    category: 'Technique',
    uploadDate: '2022-11-14',
    fileSize: '3.1 Mo',
    downloadUrl: '#'
  },
  {
    id: 'doc-6',
    name: 'Contrat_Assurance_Allianz_2026.pdf',
    category: 'Contrat',
    uploadDate: '2026-01-10',
    fileSize: '2.5 Mo',
    downloadUrl: '#'
  }
];

export const mockStats: BuildingStats = {
  totalLots: 14,
  totalTantiemes: 1000,
  totalCoOwners: 6,
  currentReserve: 18450, // €
  annualBudget: 22000, // €
  collectedFeesYTD: 16500, // €
  openIncidentsCount: 3
};
