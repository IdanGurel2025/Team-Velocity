import React, { useState, useMemo } from 'react';
import { Dream } from '../types';

interface DreamListProps {
  dreams: Dream[];
  onDreamClick: (dream: Dream) => void;
  onEdit: (dream: Dream) => void;
  onLogStatus?: (dream: Dream) => void;
}

const DreamList: React.FC<DreamListProps> = ({ dreams, onDreamClick, onEdit, onLogStatus }) => {
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOwner, setFilterOwner] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [filterPromise, setFilterPromise] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Sort State
  const [sortField, setSortField] = useState<keyof Dream | 'status'>('velocityNew');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Helper to get status
  const getStatus = (d: Dream) => {
     if (!d.statusLogs || d.statusLogs.length === 0) return 'Pending';
     return d.statusLogs.sort((a, b) => b.timestamp - a.timestamp)[0].status;
  };

  // Derive unique values for dropdowns (memoized)
  const { uniqueOwners, uniqueTeams, uniquePromises, uniqueStatuses } = useMemo(() => {
      const owners = Array.from(new Set(dreams.map(d => d.owner))).filter(Boolean).sort();
      const teams = Array.from(new Set(dreams.map(d => d.team))).filter(Boolean).sort();
      // Promise is mapped to 'title' in current data model
      const promises = Array.from(new Set(dreams.map(d => d.title))).filter(Boolean).sort();
      const statuses = ['Pending', 'On-track', 'Delayed', 'Done'];
      return { uniqueOwners: owners, uniqueTeams: teams, uniquePromises: promises, uniqueStatuses: statuses };
  }, [dreams]);

  const handleSort = (field: keyof Dream | 'status') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const handleEditClick = (e: React.MouseEvent, dream: Dream) => {
    e.stopPropagation();
    onEdit(dream);
  };

  const sortedDreams = useMemo(() => {
    return dreams
    .filter(d => {
      const status = getStatus(d);
      const matchesSearch = 
        d.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        d.owner.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.result.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesOwner = filterOwner ? d.owner === filterOwner : true;
      const matchesTeam = filterTeam ? d.team === filterTeam : true;
      const matchesPromise = filterPromise ? d.title === filterPromise : true;
      const matchesStatus = filterStatus ? status === filterStatus : true;

      return matchesSearch && matchesOwner && matchesTeam && matchesPromise && matchesStatus;
    })
    .sort((a, b) => {
      let aVal: any = a[sortField as keyof Dream];
      let bVal: any = b[sortField as keyof Dream];
      
      if (sortField === 'status') {
          aVal = getStatus(a);
          bVal = getStatus(b);
      }

      if (typeof aVal === 'string' && typeof bVal === 'string') {
          return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      if (typeof aVal === 'number' && typeof bVal === 'number') {
          return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return 0;
    });
  }, [dreams, searchTerm, filterOwner, filterTeam, filterPromise, filterStatus, sortField, sortDirection]);

  const Th = ({ field, label, className = "" }: { field: keyof Dream | 'status', label: string, className?: string }) => (
    <th 
      onClick={() => handleSort(field)}
      className={`px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-50 transition-colors select-none ${className}`}
    >
      <div className="flex items-center gap-1">
        {label}
        {sortField === field && (
          <span className="text-indigo-600">{sortDirection === 'asc' ? '↑' : '↓'}</span>
        )}
      </div>
    </th>
  );

  const getStatusBadge = (status: string) => {
    switch(status) {
        case 'On-track': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
        case 'Delayed': return 'bg-red-100 text-red-800 border-red-200';
        case 'Done': return 'bg-blue-100 text-blue-800 border-blue-200';
        default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="bg-white shadow-sm rounded-lg border border-slate-200 overflow-hidden animate-fade-in flex flex-col h-full">
      {/* Filters Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50 space-y-4">
        <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800">All Initiatives</h2>
            <div className="text-sm text-slate-500 font-medium">
                {sortedDreams.length} items found
            </div>
        </div>
        
        <div className="flex flex-wrap gap-3">
            {/* Search */}
            <input
                type="text"
                placeholder="Search text..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500 w-full sm:w-48 bg-white"
            />
            
            {/* Owner Filter */}
            <select
                value={filterOwner}
                onChange={(e) => setFilterOwner(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500 w-full sm:w-40 bg-white"
            >
                <option value="">All Owners</option>
                {uniqueOwners.map(o => <option key={o} value={o}>{o}</option>)}
            </select>

            {/* Team Filter */}
            <select
                value={filterTeam}
                onChange={(e) => setFilterTeam(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500 w-full sm:w-40 bg-white"
            >
                <option value="">All Teams</option>
                {uniqueTeams.map(t => <option key={t} value={t}>{t}</option>)}
            </select>

            {/* Promise Filter */}
            <select
                value={filterPromise}
                onChange={(e) => setFilterPromise(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500 w-full sm:w-40 bg-white"
            >
                <option value="">All Promises</option>
                {uniquePromises.map(p => <option key={p} value={p}>{p}</option>)}
            </select>

            {/* Status Filter */}
            <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500 w-full sm:w-40 bg-white"
            >
                <option value="">All Statuses</option>
                {uniqueStatuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

             {/* Reset Filters */}
             {(filterOwner || filterTeam || filterPromise || filterStatus || searchTerm) && (
                <button 
                    onClick={() => {
                        setFilterOwner('');
                        setFilterTeam('');
                        setFilterPromise('');
                        setFilterStatus('');
                        setSearchTerm('');
                    }}
                    className="px-3 py-2 text-sm text-slate-500 hover:text-indigo-600 font-medium transition-colors"
                >
                    Clear Filters
                </button>
             )}
        </div>
      </div>
      
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <Th field="result" label="Dream Result" className="min-w-[300px]" />
              <Th field="title" label="Promise" />
              <Th field="team" label="Team" />
              <Th field="owner" label="Owner" />
              <Th field="status" label="Status" />
              <Th field="impact" label="Impact" />
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Qual (Cur→New)</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Time (Cur→New)</th>
              <Th field="velocityNew" label="Vel (New)" />
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider sticky right-0 bg-slate-50 shadow-l">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {sortedDreams.length > 0 ? (
                sortedDreams.map((dream) => {
                const status = getStatus(dream);
                return (
                <tr 
                    key={dream.id} 
                    className="hover:bg-slate-50 transition-colors cursor-pointer group"
                    onClick={() => onDreamClick(dream)}
                >
                    <td className="px-4 py-4">
                        <div className="text-sm font-medium text-slate-900 line-clamp-2" title={dream.result}>{dream.result}</div>
                    </td>
                    <td className="px-4 py-4">
                         <div className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-700 whitespace-nowrap">
                            {dream.title}
                         </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-600">
                        {dream.team}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                            <span className="h-6 w-6 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                                {dream.owner.charAt(0)}
                            </span>
                            <span className="text-sm text-slate-700">{dream.owner}</span>
                        </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadge(status)}`}>
                            {status}
                        </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 font-medium">
                        {dream.impact}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500">
                        {dream.qualityActual} <span className="text-slate-300">→</span> <b>{dream.qualityNew}</b>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500">
                        {dream.timeCurrent} <span className="text-slate-300">→</span> <b>{dream.timeNew}</b>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-bold text-indigo-600">
                        {dream.velocityNew.toFixed(1)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap sticky right-0 bg-white group-hover:bg-slate-50 shadow-l">
                        <div className="flex gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                                onClick={(e) => handleEditClick(e, dream)}
                                className="text-slate-400 hover:text-indigo-600 transition-colors"
                                title="Edit"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                                    <path d="M5.433 13.917l1.262-3.155A4 4 0 017.58 9.42l6.92-6.918a2.121 2.121 0 013 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 01-.65-.65z" />
                                    <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0010 3H4.75A2.75 2.75 0 002 5.75v9.5A2.75 2.75 0 004.75 18h9.5A2.75 2.75 0 0017 15.25V10a.75.75 0 00-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5z" />
                                </svg>
                            </button>
                            {onLogStatus && (
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onLogStatus(dream);
                                    }}
                                    className="text-slate-400 hover:text-emerald-600 transition-colors"
                                    title="Log Status"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-11.25a.75.75 0 00-1.5 0v2.5h-2.5a.75.75 0 000 1.5h2.5v2.5a.75.75 0 001.5 0v-2.5h2.5a.75.75 0 000-1.5h-2.5v-2.5z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </td>
                </tr>
                );
            })) : (
                <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-slate-500 italic">
                        No initiatives match your filters.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DreamList;