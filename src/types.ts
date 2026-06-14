export enum ProfessionType {
  DOCTOR = "DOCTOR",
  ENGINEER = "ENGINEER",
  TEACHER = "TEACHER",
  DRIVER = "DRIVER",
}

export interface Profession {
  id: ProfessionType;
  name: string; // "Лікар", etc
  salary: number;
  taxes: number;
  mortgagePayment: number;
  carLoanPayment: number;
  creditCardPayment: number;
  retailPayment: number;
  livingExpenses: number;
  savings: number;
  childCost: number;
}

export interface Budget {
  // Income
  salary: number;
  dividends: number;
  realEstateCashFlow: number;
  businessCashFlow: number;
  
  // Expenses
  taxes: number;
  mortgagePayment: number;
  carLoanPayment: number;
  creditCardPayment: number;
  retailPayment: number;
  livingExpenses: number;
  childCost: number; // multiplied by numberOfChildren
  numberOfChildren: number;
}

export interface Player {
  uid: string;
  name: string;
  color: string; // e.g. "emerald", "violet", "amber", "rose"
  position: number; // 0 to 23
  profession: ProfessionType;
  budget: Budget;
  cash: number;
  passiveIncome: number;
  totalExpenses: number;
  financialTarget: number; // passive income needed to exit Rat Race
  isWinner: boolean;
  isFastTrack: boolean; // outer track
  isCharityTurnsLeft: number; // how many turns they roll 2 dice instead of 1
  isDownsizedTurnsLeft: number; // how many turns they skip
}

export interface GameCard {
  id: string;
  type: "SMALL_DEAL" | "BIG_DEAL" | "EXPENSE" | "MARKET" | "CHARITY" | "BABY" | "DOWNSIZED";
  title: string;
  description: string;
  cost?: number;
  downPayment?: number;
  loan?: number;
  cashFlow?: number;
  sharesOwned?: number;
  stockSymbol?: string;
  stockPrice?: number;
  stockRange?: string;
  sellingPrice?: number;
  valueChange?: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // Lucide icon name
  askiReward: number;
}

export interface VideoLesson {
  id: string;
  title: string;
  duration: number; // in seconds
  thumbnail: string;
  embedCode?: string;
  embedUrl?: string;
  advisorQuote: string;
  askiReward: number;
  isPreview?: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL: string;
  balanceASKI: number;
  completedVideos: string[];
  achievements: string[];
  gamesPlayed: number;
  createdAt: any;
  isAdmin?: boolean;
  isGuest?: boolean;
  isModerator?: boolean;
  isTrainer?: boolean;
  isGameUnlocked?: boolean;
  curatorCode?: string;
  assignedCuratorId?: string;
  assignedGames?: string[];
  testAnswersAtStart?: any;
}
