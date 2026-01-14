export interface SubDream {
  id: string;
  title: string;
  promise: string;
  team: string;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
}

export interface StatusLog {
  id: string;
  month: number; // 1-12
  status: 'Delayed' | 'On-track' | 'Done';
  comments: string;
  timestamp: number;
}

export interface Dream {
  id: string;
  owner: string;
  title: string; // "What do we deliver?"
  objective: string; // "Why are we doing this?"
  result: string; // "Dream Result"
  
  // Metrics (1-4 scale)
  impact: number; // Scale ($)
  qualityActual: number;
  qualityNew: number;
  timeCurrent: number;
  timeNew: number;

  // Calculated
  velocityCurrent: number;
  velocityNew: number;
  
  team: string; // e.g., "Data, Analytics"
  
  // New Metadata
  subDreams: SubDream[];
  statusLogs: StatusLog[];
}

export interface MetricsSummary {
  totalIdeas: number;
  avgVelocityUplift: number;
  totalImpact: number;
  avgTimeReduction: number;
}