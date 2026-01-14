import { Dream, SubDream } from '../types';
import { calculateVelocity } from '../constants';

// Helper to parse a single CSV line handling quotes
const parseCSVLine = (text: string): string[] => {
  const result: string[] = [];
  let cell = '';
  let inQuotes = false;
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(cell.trim());
      cell = '';
    } else {
      cell += char;
    }
  }
  result.push(cell.trim());
  return result;
};

export const parseCSV = (csvText: string): Dream[] => {
  const lines = csvText.split(/\r\n|\n/).filter(l => l.trim().length > 0);
  
  // Locate header row containing "Dream Result" and "Objective"
  let headerIndex = -1;
  for(let i=0; i<Math.min(10, lines.length); i++) {
     if (lines[i].toLowerCase().includes('dream result') && lines[i].toLowerCase().includes('objective')) {
         headerIndex = i;
         break;
     }
  }

  if (headerIndex === -1) return [];

  const dreams: Dream[] = [];
  let currentDream: Dream | null = null;

  for (let i = headerIndex + 1; i < lines.length; i++) {
    const row = parseCSVLine(lines[i]);
    // Ensure row has enough columns (at least up to Q4)
    if (row.length < 20) continue; 

    // Mappings based on provided file
    const idxResult = 0;       // A: Dream Result
    const idxObjective = 1;    // B: Objective
    const idxImpact = 2;       // C: Scale (1-4)
    const idxQualAct = 3;      // D: Quality Actual
    const idxQualNew = 4;      // E: Quality New
    const idxTimeCur = 5;      // F: Time Current
    const idxTimeNew = 6;      // G: Time New
    
    // Sub-dream / Meta
    const idxQIdeas = 11;      // L: Q Ideas (Sub-dream Title)
    const idxOwner = 12;       // M: PM (Owner)
    const idxPromise = 13;     // N: Promise (Dream Title / Sub-dream Label)
    const idxTeam = 14;        // O: Teams
    
    const idxQ1 = 18;          // S: Q1
    const idxQ2 = 19;          // T: Q2
    const idxQ3 = 20;          // U: Q3
    const idxQ4 = 21;          // V: Q4

    // 1. Check if this is a Parent Row (Dream Result is present)
    if (row[idxResult] && row[idxResult].trim() !== '') {
        // Push previous dream if exists
        if (currentDream) dreams.push(currentDream);

        const impact = parseFloat(row[idxImpact]) || 1;
        const qA = parseFloat(row[idxQualAct]) || 1;
        const qN = parseFloat(row[idxQualNew]) || 1;
        const tC = parseFloat(row[idxTimeCur]) || 1;
        const tN = parseFloat(row[idxTimeNew]) || 1;
        
        // Use Promise (N) as Title if available, otherwise Result (A)
        const title = row[idxPromise] && row[idxPromise].trim() ? row[idxPromise] : row[idxResult];

        currentDream = {
            id: `dream-${i}`,
            title: title,
            objective: row[idxObjective],
            result: row[idxResult],
            owner: row[idxOwner] || 'Unknown',
            team: row[idxTeam] || 'Unassigned',
            impact: Math.min(4, Math.max(1, impact)),
            qualityActual: Math.min(4, Math.max(1, qA)),
            qualityNew: Math.min(4, Math.max(1, qN)),
            timeCurrent: Math.min(4, Math.max(1, tC)),
            timeNew: Math.min(4, Math.max(1, tN)),
            velocityCurrent: calculateVelocity(impact, qA, tC),
            velocityNew: calculateVelocity(impact, qN, tN),
            subDreams: [],
            statusLogs: []
        };
    }

    // 2. Process Sub-dream (Q Idea) for current dream
    // Every row can have a sub-dream, including the parent row itself if Col L is populated
    if (currentDream) {
        const subTitle = row[idxQIdeas];
        if (subTitle && subTitle.trim()) {
            // Check quarters
            const quarters: string[] = [];
            if (row[idxQ1]?.toUpperCase() === 'TRUE') quarters.push('Q1');
            if (row[idxQ2]?.toUpperCase() === 'TRUE') quarters.push('Q2');
            if (row[idxQ3]?.toUpperCase() === 'TRUE') quarters.push('Q3');
            if (row[idxQ4]?.toUpperCase() === 'TRUE') quarters.push('Q4');

            // Promise label for sub-dream is Col N
            const promiseLabel = row[idxPromise] || 'Planned';
            const teamLabel = row[idxTeam] || currentDream.team;

            // If found quarters, create entries
            if (quarters.length > 0) {
                quarters.forEach((q, qIdx) => {
                     currentDream!.subDreams.push({
                        id: `sd-${i}-${qIdx}`,
                        title: subTitle,
                        promise: promiseLabel,
                        team: teamLabel,
                        quarter: q as 'Q1'|'Q2'|'Q3'|'Q4'
                    });
                });
            } else {
                 currentDream.subDreams.push({
                    id: `sd-${i}-def`,
                    title: subTitle,
                    promise: promiseLabel,
                    team: teamLabel,
                    quarter: 'Q1'
                });
            }
        }
    }
  }

  // Push the last dream
  if (currentDream) dreams.push(currentDream);

  return dreams;
};