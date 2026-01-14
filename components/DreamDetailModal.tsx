import React, { useState, useEffect } from 'react';
import { Dream, SubDream, StatusLog } from '../types';
import { TEAMS, calculateVelocity } from '../constants';

interface DreamDetailModalProps {
  dream: Dream;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedDream: Dream) => void;
  initialTab?: 'details' | 'quarters' | 'status';
}

const DreamDetailModal: React.FC<DreamDetailModalProps> = ({ dream, isOpen, onClose, onSave, initialTab = 'quarters' }) => {
  const [localDream, setLocalDream] = useState<Dream>(dream);
  const [activeTab, setActiveTab] = useState<'details' | 'quarters' | 'status'>(initialTab);
  const [editingSubDreamId, setEditingSubDreamId] = useState<string | null>(null);
  
  // New Status Log Form State
  const [newLog, setNewLog] = useState<Partial<StatusLog>>({
    month: new Date().getMonth() + 1,
    status: 'On-track',
    comments: ''
  });

  useEffect(() => {
    setLocalDream(dream);
    setActiveTab(initialTab);
  }, [dream, initialTab]);

  if (!isOpen) return null;

  const handleSave = () => {
    // Recalculate velocities in case metrics changed in the details tab
    const velCurrent = calculateVelocity(localDream.impact, localDream.qualityActual, localDream.timeCurrent);
    const velNew = calculateVelocity(localDream.impact, localDream.qualityNew, localDream.timeNew);
    
    onSave({
      ...localDream,
      velocityCurrent: velCurrent,
      velocityNew: velNew
    });
    onClose();
  };

  const handleMetricChange = (field: keyof Dream, value: number) => {
    setLocalDream(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleTextChange = (field: keyof Dream, value: string) => {
     setLocalDream(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Sub-dream editing
  const updateSubDream = (id: string, field: keyof SubDream, value: string) => {
    setLocalDream(prev => ({
      ...prev,
      subDreams: prev.subDreams.map(sd => 
        sd.id === id ? { ...sd, [field]: value } : sd
      )
    }));
  };

  const deleteSubDream = (id: string) => {
    if (window.confirm('Are you sure you want to remove this item?')) {
        setLocalDream(prev => ({
        ...prev,
        subDreams: prev.subDreams.filter(sd => sd.id !== id)
        }));
    }
  };

  // Status Log Logic
  const handleAddLog = () => {
    if (!newLog.month || !newLog.status) return;
    if (!newLog.comments || !newLog.comments.trim()) {
        alert("Please add a comment to log the status.");
        return;
    }
    
    const log: StatusLog = {
      id: `log-${Date.now()}`,
      month: newLog.month,
      status: newLog.status as 'Delayed' | 'On-track' | 'Done',
      comments: newLog.comments,
      timestamp: Date.now()
    };

    setLocalDream(prev => ({
      ...prev,
      statusLogs: [...(prev.statusLogs || []), log]
    }));

    // Reset form
    setNewLog({
      month: new Date().getMonth() + 1,
      status: 'On-track',
      comments: ''
    });
  };

  const quarters = ['Q1', 'Q2', 'Q3', 'Q4'] as const;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

      <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-4xl border border-slate-200 flex flex-col max-h-[90vh]">
          
          {/* Header */}
          <div className="bg-slate-50 px-6 py-5 border-b border-slate-100 flex justify-between items-start shrink-0">
            <div className="w-full mr-8">
              <div className="flex items-center gap-2 mb-2">
                 <select 
                    value={localDream.team}
                    onChange={(e) => handleTextChange('team', e.target.value)}
                    className="text-xs font-medium text-indigo-700 bg-indigo-50 border-none rounded-md py-1 pl-2 pr-6 focus:ring-indigo-500 cursor-pointer"
                 >
                    {TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
                 </select>
                <span className="text-slate-400 text-sm">•</span>
                <div className="flex items-center gap-1 text-sm text-slate-500 font-medium">
                  Owner: 
                  <input 
                    type="text" 
                    value={localDream.owner}
                    onChange={(e) => handleTextChange('owner', e.target.value)}
                    className="border-none bg-transparent p-0 focus:ring-0 text-slate-800 font-semibold w-32 ml-1 border-b border-dashed border-slate-300 focus:border-indigo-500"
                  />
                </div>
              </div>
              <input 
                type="text"
                value={localDream.title}
                onChange={(e) => handleTextChange('title', e.target.value)}
                className="text-2xl font-bold leading-6 text-slate-900 w-full bg-transparent border-0 p-0 focus:ring-0 placeholder:text-slate-300"
                placeholder="Dream Title"
              />
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-500 focus:outline-none"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
             <div className="px-6 py-4">
                {/* Tabs */}
                <div className="border-b border-slate-200 mb-6 sticky top-0 bg-white z-10 pt-2">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button
                    onClick={() => setActiveTab('quarters')}
                    className={`${activeTab === 'quarters' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                    >
                    Quarterly Roadmap
                    </button>
                    <button
                    onClick={() => setActiveTab('details')}
                    className={`${activeTab === 'details' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                    >
                    Strategic Details
                    </button>
                    <button
                    onClick={() => setActiveTab('status')}
                    className={`${activeTab === 'status' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                    >
                    Status Logs
                    </button>
                </nav>
                </div>

                {activeTab === 'details' && (
                <div className="space-y-6 animate-fade-in pb-8">
                    {/* Objective */}
                    <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">
                        Objective
                    </label>
                    <textarea
                        rows={3}
                        className="block w-full rounded-md border-0 py-2.5 px-3 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 bg-slate-50 focus:bg-white transition-colors"
                        value={localDream.objective}
                        onChange={(e) => handleTextChange('objective', e.target.value)}
                    />
                    <p className="mt-1 text-xs text-slate-500">Why are we doing this? Update the core objective here.</p>
                    </div>

                    {/* Dream Result */}
                    <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">
                        Dream Result
                    </label>
                    <textarea
                        rows={2}
                        className="block w-full rounded-md border-0 py-2.5 px-3 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 bg-slate-50 focus:bg-white transition-colors"
                        value={localDream.result}
                        onChange={(e) => handleTextChange('result', e.target.value)}
                    />
                    </div>

                    {/* Metrics Editable */}
                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-4">Success Metrics (1-4)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Impact ($)</label>
                            <input 
                                type="range" min="1" max="4" step="1" 
                                value={localDream.impact} 
                                onChange={(e) => handleMetricChange('impact', parseFloat(e.target.value))}
                                className="w-full accent-indigo-600"
                            />
                            <div className="flex justify-between text-xs text-slate-500 mt-1"><span>Low (1)</span><span>Current: {localDream.impact}</span><span>High (4)</span></div>
                        </div>
                        <div>{/* Spacer */}</div>

                        <div className="space-y-4">
                            <h5 className="font-semibold text-slate-800 text-sm border-b border-slate-200 pb-1">Current State</h5>
                            <div>
                                <label className="block text-xs font-medium text-slate-500">Quality Actual</label>
                                <input 
                                    type="number" min="1" max="4" 
                                    value={localDream.qualityActual}
                                    onChange={(e) => handleMetricChange('qualityActual', parseFloat(e.target.value))}
                                    className="mt-1 block w-20 rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500">Time Spent</label>
                                <input 
                                    type="number" min="1" max="4" 
                                    value={localDream.timeCurrent}
                                    onChange={(e) => handleMetricChange('timeCurrent', parseFloat(e.target.value))}
                                    className="mt-1 block w-20 rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h5 className="font-semibold text-slate-800 text-sm border-b border-slate-200 pb-1">Future State</h5>
                            <div>
                                <label className="block text-xs font-medium text-slate-500">Quality Expected</label>
                                <input 
                                    type="number" min="1" max="4" 
                                    value={localDream.qualityNew}
                                    onChange={(e) => handleMetricChange('qualityNew', parseFloat(e.target.value))}
                                    className="mt-1 block w-20 rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500">Time Expected</label>
                                <input 
                                    type="number" min="1" max="4" 
                                    value={localDream.timeNew}
                                    onChange={(e) => handleMetricChange('timeNew', parseFloat(e.target.value))}
                                    className="mt-1 block w-20 rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                />
                            </div>
                        </div>
                    </div>
                    </div>
                </div>
                )}

                {activeTab === 'quarters' && (
                <div className="animate-fade-in pb-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {quarters.map((q) => {
                        const subDreams = localDream.subDreams?.filter(sd => sd.quarter === q) || [];
                        
                        return (
                            <div key={q} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 flex flex-col h-full">
                            <div className="flex items-center justify-between mb-3 border-b border-slate-200 pb-2">
                                <span className="font-bold text-slate-900">{q}</span>
                                <span className="text-xs font-medium text-slate-400">{subDreams.length} items</span>
                            </div>
                            
                            <div className="space-y-3 flex-1">
                                {subDreams.map(sd => {
                                    const isEditing = editingSubDreamId === sd.id;
                                    return (
                                        <div key={sd.id} className="bg-white p-3 rounded-lg shadow-sm border border-slate-100 group relative">
                                            {isEditing ? (
                                                <div className="space-y-2">
                                                    <input 
                                                        className="w-full text-sm font-medium border-slate-300 rounded focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2"
                                                        value={sd.title}
                                                        onChange={(e) => updateSubDream(sd.id, 'title', e.target.value)}
                                                        placeholder="Milestone Title"
                                                    />
                                                     <div className="flex gap-2">
                                                        <input 
                                                            className="w-1/2 text-xs border-slate-300 rounded focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2"
                                                            value={sd.promise}
                                                            onChange={(e) => updateSubDream(sd.id, 'promise', e.target.value)}
                                                            placeholder="Promise/Label"
                                                        />
                                                         <select 
                                                            className="w-1/2 text-xs border-slate-300 rounded focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2"
                                                            value={sd.team}
                                                            onChange={(e) => updateSubDream(sd.id, 'team', e.target.value)}
                                                        >
                                                            {TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
                                                        </select>
                                                     </div>
                                                     <div className="flex justify-end pt-2">
                                                        <button 
                                                            onClick={() => setEditingSubDreamId(null)}
                                                            className="text-xs bg-indigo-600 text-white px-2 py-1 rounded hover:bg-indigo-700"
                                                        >
                                                            Done
                                                        </button>
                                                     </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <p className="text-sm font-medium text-slate-800 mb-2 pr-6">{sd.title}</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        <span className="inline-flex items-center rounded bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                                                        {sd.promise}
                                                        </span>
                                                        <span className="inline-flex items-center rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                                                        {sd.team}
                                                        </span>
                                                    </div>
                                                    
                                                    {/* Action Buttons */}
                                                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button 
                                                            onClick={() => setEditingSubDreamId(sd.id)}
                                                            className="p-1 text-slate-400 hover:text-indigo-600 rounded bg-white shadow-sm ring-1 ring-slate-200"
                                                            title="Edit"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                                                                <path d="M5.433 13.917l1.262-3.155A4 4 0 017.58 9.42l6.92-6.918a2.121 2.121 0 013 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 01-.65-.65z" />
                                                                <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0010 3H4.75A2.75 2.75 0 002 5.75v9.5A2.75 2.75 0 004.75 18h9.5A2.75 2.75 0 0017 15.25V10a.75.75 0 00-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5z" />
                                                            </svg>
                                                        </button>
                                                        <button 
                                                            onClick={() => deleteSubDream(sd.id)}
                                                            className="p-1 text-slate-400 hover:text-red-600 rounded bg-white shadow-sm ring-1 ring-slate-200"
                                                            title="Delete"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                                                                <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z" clipRule="evenodd" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    );
                                })}
                                {/* Add New Placeholder (Simple) */}
                                <button 
                                    className="w-full py-2 border-2 border-dashed border-slate-200 rounded-lg text-slate-400 text-xs font-medium hover:border-indigo-300 hover:text-indigo-500 transition-colors"
                                    onClick={() => {
                                        const newId = `sd-${Date.now()}`;
                                        setLocalDream(prev => ({
                                            ...prev,
                                            subDreams: [...prev.subDreams, {
                                                id: newId,
                                                title: 'New Milestone',
                                                promise: 'Planned',
                                                team: prev.team,
                                                quarter: q
                                            }]
                                        }));
                                        setEditingSubDreamId(newId);
                                    }}
                                >
                                    + Add to {q}
                                </button>
                            </div>
                            </div>
                        );
                        })}
                    </div>
                </div>
                )}

                {activeTab === 'status' && (
                  <div className="animate-fade-in pb-8">
                     {/* Add New Status */}
                     <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6">
                        <h4 className="text-sm font-bold text-slate-800 mb-3">Log New Update</h4>
                        <div className="flex gap-4 mb-3">
                           <div className="w-32">
                              <label className="block text-xs font-medium text-slate-500 mb-1">Month (1-12)</label>
                              <input 
                                 type="number" min="1" max="12"
                                 className="w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm px-3 py-2"
                                 value={newLog.month}
                                 onChange={(e) => setNewLog({...newLog, month: parseInt(e.target.value)})}
                              />
                           </div>
                           <div className="w-48">
                              <label className="block text-xs font-medium text-slate-500 mb-1">Status</label>
                              <select 
                                 className="w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm px-3 py-2"
                                 value={newLog.status}
                                 onChange={(e) => setNewLog({...newLog, status: e.target.value as any})}
                              >
                                 <option value="On-track">On-track</option>
                                 <option value="Delayed">Delayed</option>
                                 <option value="Done">Done</option>
                              </select>
                           </div>
                        </div>
                        <div className="mb-3">
                           <label className="block text-xs font-medium text-slate-500 mb-1">
                                Comments <span className="text-red-500">*</span>
                           </label>
                           <textarea 
                              className="w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm px-3 py-2"
                              rows={2}
                              value={newLog.comments}
                              onChange={(e) => setNewLog({...newLog, comments: e.target.value})}
                              placeholder="Describe progress, blockers, or next steps..."
                           />
                        </div>
                        <div className="flex justify-end">
                           <button 
                              onClick={handleAddLog}
                              className={`bg-indigo-600 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-indigo-700 shadow-sm transition-colors ${
                                  !newLog.comments?.trim() ? 'opacity-50 cursor-not-allowed' : ''
                              }`}
                              disabled={!newLog.comments?.trim()}
                           >
                              Add Update
                           </button>
                        </div>
                     </div>

                     {/* Status History */}
                     <div>
                        <h4 className="text-sm font-bold text-slate-800 mb-3">Status History</h4>
                        {(!localDream.statusLogs || localDream.statusLogs.length === 0) ? (
                           <div className="text-center py-8 text-slate-400 text-sm italic border-2 border-dashed border-slate-100 rounded-lg">
                              No status updates logged yet.
                           </div>
                        ) : (
                           <div className="space-y-4">
                              {[...(localDream.statusLogs)].sort((a,b) => b.month - a.month).map((log) => (
                                 <div key={log.id} className="bg-white border border-slate-100 rounded-lg p-4 shadow-sm flex gap-4">
                                    <div className="flex-shrink-0 flex flex-col items-center justify-center w-12 h-12 bg-slate-100 rounded-full">
                                       <span className="text-xs font-bold text-slate-500 uppercase">Mth</span>
                                       <span className="text-lg font-bold text-slate-800">{log.month}</span>
                                    </div>
                                    <div className="flex-1">
                                       <div className="flex justify-between items-start">
                                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                             ${log.status === 'Delayed' ? 'bg-red-100 text-red-800' : 
                                               log.status === 'Done' ? 'bg-blue-100 text-blue-800' : 
                                               'bg-emerald-100 text-emerald-800'}`}>
                                             {log.status}
                                          </span>
                                          <span className="text-xs text-slate-400">
                                             {new Date(log.timestamp).toLocaleDateString()}
                                          </span>
                                       </div>
                                       <p className="mt-2 text-sm text-slate-600 whitespace-pre-wrap">{log.comments}</p>
                                    </div>
                                 </div>
                              ))}
                           </div>
                        )}
                     </div>
                  </div>
                )}
            </div>
          </div>

          {/* Footer */}
          <div className="bg-slate-50 px-6 py-4 flex flex-row-reverse gap-3 border-t border-slate-100 shrink-0">
            <button
              type="button"
              className="inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 sm:w-auto"
              onClick={handleSave}
            >
              Save Changes
            </button>
            <button
              type="button"
              className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50 sm:mt-0 sm:w-auto"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DreamDetailModal;