import React, { useMemo } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  ReferenceLine,
  ReferenceArea,
  Label,
  LabelList
} from 'recharts';
import { Dream } from '../types';
import { COLORS, TEAMS } from '../constants';

interface DashboardProps {
  dreams: Dream[];
  onDreamClick: (dream: Dream) => void;
}

// Helper to add visual noise to discrete integer scales so dots don't overlap perfectly
const withJitter = (val: number, factor = 0.25) => val + (Math.random() - 0.5) * factor;

// Helper to generate consistent colors from strings (HSL) for Teams
const getStringColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = Math.abs(hash) % 360;
  return `hsl(${h}, 70%, 55%)`;
};

// Helper for consistent promise coloring based on the chart palette
const getPromiseColor = (name: string) => {
  const hash = Math.abs(name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0));
  return COLORS.chart[hash % COLORS.chart.length];
};

const Dashboard: React.FC<DashboardProps> = ({ dreams, onDreamClick }) => {
  // 1. Calculate KPIs
  const kpis = useMemo(() => {
    const totalImpact = dreams.reduce((sum, d) => sum + d.impact, 0);
    const totalVelCurrent = dreams.reduce((sum, d) => sum + d.velocityCurrent, 0);
    const totalVelNew = dreams.reduce((sum, d) => sum + d.velocityNew, 0);
    const velocityUplift = totalVelNew - totalVelCurrent;
    const velocityGrowth = totalVelCurrent > 0 ? (velocityUplift / totalVelCurrent) * 100 : 0;
    
    // Efficiency: Lower time is better. 
    const avgTimeCurrent = dreams.reduce((sum, d) => sum + d.timeCurrent, 0) / (dreams.length || 1);
    const avgTimeNew = dreams.reduce((sum, d) => sum + d.timeNew, 0) / (dreams.length || 1);
    const timeSavedPercent = ((avgTimeCurrent - avgTimeNew) / avgTimeCurrent) * 100;

    return {
      totalDreams: dreams.length,
      totalImpact,
      velocityUplift,
      velocityGrowth,
      timeSavedPercent
    };
  }, [dreams]);

  // 2. Prepare Data for Charts
  const { velocityShiftData, promiseStats, teamStats, axisDomains } = useMemo(() => {
    // A. Velocity Shift (Main Scatter)
    const vShift = dreams.map(d => {
      const promiseName = d.title ? d.title.trim() : 'Uncategorized';
      return {
        ...d,
        // Add jitter for visualization only
        visVelCurrent: d.velocityCurrent, 
        visVelNew: d.velocityNew,
        // Align color with Velocity Impact chart (by Promise)
        fill: getPromiseColor(promiseName)
      };
    });

    // Calculate dynamic domains
    const maxVelCurrent = Math.ceil(Math.max(...dreams.map(d => d.velocityCurrent), 0));
    const maxVelNew = Math.ceil(Math.max(...dreams.map(d => d.velocityNew), 0));
    const xDomainMax = maxVelCurrent + 1;
    const yDomainMax = maxVelNew + 1;
    const refMax = Math.max(xDomainMax, yDomainMax);

    // B. Promise Stats (Velocity Impact by Promise)
    // Aggregate by Promise (Title) and calculate Avg Velocity Impact (New - Current)
    const promiseMap = new Map<string, { totalUplift: number; count: number }>();
    dreams.forEach(d => {
        const uplift = d.velocityNew - d.velocityCurrent;
        // Assuming 'title' maps to Promise based on CSV logic, or use a fallback
        const promise = d.title ? d.title.trim() : 'Uncategorized';
        
        const entry = promiseMap.get(promise) || { totalUplift: 0, count: 0 };
        entry.totalUplift += uplift;
        entry.count += 1;
        promiseMap.set(promise, entry);
    });

    const pStats = Array.from(promiseMap.entries())
        .map(([name, data]) => ({
            name,
            avgImpact: data.totalUplift / data.count,
            count: data.count,
            // Use same color logic as Scatter chart
            fill: getPromiseColor(name)
        }))
        // Filter out items with rank (impact) of 0
        .filter(item => Math.abs(item.avgImpact) > 0.01)
        .sort((a, b) => b.avgImpact - a.avgImpact);

    // C. Team Stats (Bar Chart)
    const teamMap = new Map<string, { name: string; velocityGain: number; totalImpact: number }>();
    dreams.forEach(d => {
      const gain = d.velocityNew - d.velocityCurrent;
      // Split team string by comma to handle multiple teams (e.g. "Data, Analytics")
      // Attribute the full gain to each team involved
      const teams = d.team ? d.team.split(',').map(t => t.trim()).filter(t => t.length > 0) : ['Unassigned'];
      
      teams.forEach(teamName => {
        const current = teamMap.get(teamName) || { name: teamName, velocityGain: 0, totalImpact: 0 };
        current.velocityGain += gain;
        current.totalImpact += d.impact;
        teamMap.set(teamName, current);
      });
    });
    
    const tStats = Array.from(teamMap.values())
      .sort((a, b) => b.velocityGain - a.velocityGain)
      .map((t) => {
        return {
           ...t,
           fill: getStringColor(t.name)
        };
      });

    return { 
      velocityShiftData: vShift, 
      promiseStats: pStats, 
      teamStats: tStats,
      axisDomains: { xMax: xDomainMax, yMax: yDomainMax, refMax }
    };
  }, [dreams]);

  // Custom Tooltips
  const ScatterTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white/95 backdrop-blur-sm p-4 border border-slate-200 shadow-xl rounded-xl text-sm text-slate-800 max-w-xs ring-1 ring-slate-900/5 z-50 relative pointer-events-none">
          <div className="mb-3 pb-3 border-b border-slate-100">
            <div className="flex items-start gap-2">
                <span className="w-3 h-3 rounded-full mt-1 shrink-0 shadow-sm" style={{ backgroundColor: data.fill }}></span>
                <div>
                    <p className="font-bold text-slate-900 leading-snug">{data.title}</p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">{data.owner} • {data.team}</p>
                </div>
            </div>
          </div>
          
          {/* Highlighted Description Area */}
          <div className="mb-4 bg-slate-50 p-3 rounded-lg border border-slate-100 shadow-inner">
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Dream Result</p>
             <p className="text-xs text-slate-700 leading-relaxed font-medium">"{data.result}"</p>
          </div>

          <div className="space-y-1.5">
            <p className="flex justify-between items-center"><span className="text-slate-500 text-xs">Business Impact:</span> <span className="font-bold text-amber-600">{data.impact}/4</span></p>
            <div className="flex justify-between items-center">
                <span className="text-slate-500 text-xs">Velocity:</span> 
                <span className="bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded text-xs font-bold border border-indigo-100">
                    {data.velocityCurrent.toFixed(1)} → {data.velocityNew.toFixed(1)}
                </span>
            </div>
          </div>
          
          <div className="mt-3 pt-2 border-t border-slate-100 text-center">
             <span className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold">Click to view details</span>
          </div>
        </div>
      );
    }
    return null;
  };

  const BarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/95 backdrop-blur-sm p-3 border border-slate-200 shadow-lg rounded-lg text-sm text-slate-800 ring-1 ring-slate-900/5 z-50">
          <p className="font-bold text-slate-900 mb-1">{label}</p>
          <p className="text-slate-600">Total Velocity Uplift: <span className="font-bold text-indigo-600">{payload[0].value.toFixed(2)}</span></p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* 1. Header & KPI Cards */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-6">Strategic Roadmap Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard 
            title="Total Initiatives" 
            value={kpis.totalDreams} 
            icon={<LightBulbIcon />} 
            trend="Active Ideas"
            color="indigo"
          />
          <KpiCard 
            title="Expected Velocity Lift" 
            value={`+${kpis.velocityUplift.toFixed(0)}`} 
            subValue={`${kpis.velocityGrowth.toFixed(0)}% Growth`}
            icon={<RocketLaunchIcon />} 
            trend="Efficiency Gain"
            color="emerald"
          />
          <KpiCard 
            title="Total Business Impact" 
            value={kpis.totalImpact} 
            icon={<CurrencyDollarIcon />} 
            trend="Cumulative Value"
            color="amber"
          />
          <KpiCard 
            title="Expected Time Reduced" 
            value={`${kpis.timeSavedPercent.toFixed(0)}%`} 
            icon={<ClockIcon />} 
            trend="Faster Delivery"
            color="blue"
          />
        </div>
      </div>

      {/* 2. Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Velocity Impact by Promise */}
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-[500px]">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 rounded-t-2xl">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <SparklesIcon className="w-5 h-5 text-indigo-500" />
              Velocity Impact
            </h2>
            <p className="text-xs text-slate-500 mt-1">Average Velocity Uplift (Delta) by Promise.</p>
          </div>
          <div className="flex-1 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={promiseStats} layout="vertical" margin={{ top: 20, right: 30, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={120} 
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  interval={0}
                />
                <Tooltip cursor={{fill: '#f8fafc'}} content={<BarTooltip />} wrapperStyle={{ zIndex: 50 }} />
                <Bar dataKey="avgImpact" name="Avg Velocity Uplift" radius={[0, 4, 4, 0]}>
                   {promiseStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                   ))}
                   <LabelList dataKey="avgImpact" position="right" formatter={(val: number) => val.toFixed(1)} style={{ fontSize: 11, fill: '#64748b' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Col: Velocity Shift (Transformation) */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-[500px]">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 rounded-t-2xl flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <ArrowTrendingUpIcon className="w-5 h-5 text-emerald-500" />
                Velocity Transformation
              </h2>
              <p className="text-xs text-slate-500 mt-1">Comparing Current Velocity vs. Expected Velocity.</p>
            </div>
            <div className="flex gap-4 text-xs">
              <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-100 border border-emerald-400"></span> Improvement Zone</div>
              <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-100 border border-slate-300"></span> Stagnation</div>
            </div>
          </div>
          <div className="flex-1 p-2 relative rounded-b-2xl overflow-hidden">
             {/* Background Gradient for Improvement Zone - kept inside a relative container */}
            <div className="absolute inset-0 pointer-events-none opacity-5">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-transparent via-transparent to-emerald-300" />
            </div>

            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  type="number" 
                  dataKey="visVelCurrent" 
                  name="Current Velocity" 
                  label={{ value: 'Current Velocity', position: 'insideBottom', offset: -10, fill: '#64748b' }}
                  tick={{fill: '#94a3b8'}}
                  domain={[0, axisDomains.xMax]}
                />
                <YAxis 
                  type="number" 
                  dataKey="visVelNew" 
                  name="Expected Velocity" 
                  label={{ value: 'Expected Velocity', angle: -90, position: 'insideLeft', fill: '#64748b' }}
                  tick={{fill: '#94a3b8'}}
                  domain={[0, axisDomains.yMax]}
                />
                {/* Bubble size based on impact */}
                <ZAxis type="number" dataKey="impact" range={[60, 400]} name="Impact" />
                
                <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<ScatterTooltip />} wrapperStyle={{ zIndex: 50 }} />
                
                {/* Diagonal Reference Line (x=y) */}
                <ReferenceLine 
                    segment={[{ x: 0, y: 0 }, { x: axisDomains.refMax, y: axisDomains.refMax }]} 
                    stroke="#94a3b8" 
                    strokeDasharray="4 4" 
                    strokeWidth={1}
                />

                <Scatter 
                  name="Dreams" 
                  data={velocityShiftData}
                  onClick={(data) => {
                     if(data && data.payload) {
                      onDreamClick(data.payload);
                    }
                  }}
                  className="cursor-pointer"
                >
                  {velocityShiftData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} fillOpacity={0.7} stroke={entry.fill} strokeWidth={1} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. Team Performance Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <UserGroupIcon className="w-5 h-5 text-amber-500" />
            Team Contribution to Velocity
          </h2>
          <p className="text-xs text-slate-500 mt-1">Which teams are driving the biggest projected improvements?</p>
        </div>
        <div className="p-5 h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={teamStats} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} interval={0} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
              <Tooltip 
                cursor={{fill: '#f8fafc'}}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                formatter={(value: number) => [value.toFixed(2), "Velocity Gain"]}
              />
              <Bar dataKey="velocityGain" name="Velocity Gain" radius={[4, 4, 0, 0]}>
                 {teamStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

// --- Sub-components & Icons ---

const KpiCard = ({ title, value, subValue, icon, trend, color }: any) => {
  const colorClasses: Record<string, string> = {
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    blue: "bg-blue-50 text-blue-600 border-blue-100",
  };
  
  const iconBg = colorClasses[color] || colorClasses.indigo;

  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-48 transition-all hover:shadow-md">
      {/* Header */}
      <div className="flex justify-between items-start mb-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 max-w-[75%] leading-tight">{title}</p>
        <div className={`p-2 rounded-lg ${iconBg} shrink-0`}>
          {icon}
        </div>
      </div>
      
      {/* Body: Value and Growth Tag - Centered in remaining space */}
      <div className="flex-1 flex flex-col items-center justify-center -mt-2">
         <h3 className="text-4xl font-bold text-slate-800 tracking-tight">{value}</h3>
         {subValue && (
            <div className="mt-2">
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{subValue}</span>
            </div>
         )}
      </div>

      {/* Footer: Trend - Pushed to bottom */}
      <div className="mt-auto pt-2 text-center border-t border-slate-50 w-full">
        <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">
            {trend}
        </p>
      </div>
    </div>
  );
};

// Simple SVG Icons
const LightBulbIcon = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-4.5 4.5 4.5 0 00-9 0 4.5 4.5 0 001.5 4.5c0 2.5 4.815 4.5 6 4.5zm0 0v6m0 0h6m-6 0h-6" />
  </svg>
);

const RocketLaunchIcon = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.631 8.41m5.96 5.96a14.926 14.926 0 01-5.841 2.58m-.119-8.54a6 6 0 00-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 00-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 01-2.448-2.448 14.9 14.9 0 01.06-.312m-2.24 2.39a4.493 4.493 0 00-1.757 4.306 4.493 4.493 0 004.306-1.758M16.5 9a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
  </svg>
);

const CurrencyDollarIcon = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const ClockIcon = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const ArrowTrendingUpIcon = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
  </svg>
);

const SparklesIcon = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
  </svg>
);

const UserGroupIcon = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
  </svg>
);

export default Dashboard;