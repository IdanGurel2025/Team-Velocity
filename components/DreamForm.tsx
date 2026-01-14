import React, { useState, useEffect } from 'react';
import { Dream } from '../types';
import { calculateVelocity, SCALES, TEAMS } from '../constants';

interface DreamFormProps {
  initialData?: Dream | null;
  onSave: (dream: Dream) => void;
  onCancel: () => void;
}

const DreamForm: React.FC<DreamFormProps> = ({ initialData, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    owner: '',
    objective: '',
    result: '',
    team: TEAMS[0],
    impact: 2,
    qualityActual: 2,
    qualityNew: 3,
    timeCurrent: 2,
    timeNew: 2
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        owner: initialData.owner || '',
        objective: initialData.objective || '',
        result: initialData.result || '',
        team: initialData.team || TEAMS[0],
        impact: initialData.impact || 2,
        qualityActual: initialData.qualityActual || 2,
        qualityNew: initialData.qualityNew || 3,
        timeCurrent: initialData.timeCurrent || 2,
        timeNew: initialData.timeNew || 2
      });
    } else {
        // Reset to defaults if no initialData
        setFormData({
            title: '',
            owner: '',
            objective: '',
            result: '',
            team: TEAMS[0],
            impact: 2,
            qualityActual: 2,
            qualityNew: 3,
            timeCurrent: 2,
            timeNew: 2
        });
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'range' ? parseInt(value) : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const velocityCurrent = calculateVelocity(formData.impact, formData.qualityActual, formData.timeCurrent);
    const velocityNew = calculateVelocity(formData.impact, formData.qualityNew, formData.timeNew);

    const dream: Dream = {
      id: initialData?.id || Date.now().toString(), // Preserve ID if editing
      ...formData,
      velocityCurrent,
      velocityNew,
      // Preserve existing sub-collections if editing, else empty
      subDreams: initialData?.subDreams || [],
      statusLogs: initialData?.statusLogs || []
    };

    onSave(dream);
  };

  const renderRangeInput = (label: string, name: keyof typeof formData, value: number, descLow: string, descHigh: string) => (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <label className="block text-sm font-medium text-slate-700">{label}</label>
        <span className="bg-indigo-100 text-indigo-800 text-xs font-semibold px-2.5 py-0.5 rounded">
          Value: {value}
        </span>
      </div>
      <input
        type="range"
        name={name}
        min={SCALES.MIN}
        max={SCALES.MAX}
        step="1"
        value={value}
        onChange={handleChange}
        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
      />
      <div className="flex justify-between text-xs text-slate-400 mt-1">
        <span>{descLow}</span>
        <span>{descHigh}</span>
      </div>
    </div>
  );

  const isEditing = !!initialData;

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-lg border border-slate-100 animate-fade-in-up">
      <div className="mb-8 border-b border-slate-100 pb-4">
        <h2 className="text-2xl font-bold text-slate-800">{isEditing ? 'Edit Dream' : 'Add New Dream'}</h2>
        <p className="text-slate-500 text-sm mt-1">
            {isEditing ? 'Update the details and estimates for this initiative.' : 'Define the initiative and estimate its velocity impact.'}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-2">What do we deliver? (Title)</label>
            <input
              required
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="e.g., Automate Partner Onboarding"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Owner</label>
            <input
              required
              type="text"
              name="owner"
              value={formData.owner}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="e.g., Jane Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Team</label>
            <select
              name="team"
              value={formData.team}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            >
              {TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-2">Why are we doing this? (Objective)</label>
            <textarea
              name="objective"
              value={formData.objective}
              onChange={handleChange}
              rows={2}
              className="w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          
           <div className="col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-2">Dream Result</label>
            <textarea
              required
              name="result"
              value={formData.result}
              onChange={handleChange}
              rows={2}
              className="w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="bg-slate-50 p-6 rounded-lg border border-slate-200 mb-8">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Calculations & Estimates (Scale 1-4)</h3>
          
          {renderRangeInput("Impact ($)", "impact", formData.impact, "Low Impact", "High Impact")}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div>
                <h4 className="font-medium text-slate-900 mb-4 border-b pb-2">Current State</h4>
                {renderRangeInput("Quality Actual", "qualityActual", formData.qualityActual, "Low Quality", "High Quality")}
                {renderRangeInput("Time Spent Today", "timeCurrent", formData.timeCurrent, "Fast (1)", "Slow (4)")}
             </div>
             <div>
                <h4 className="font-medium text-slate-900 mb-4 border-b pb-2">New State (Prediction)</h4>
                {renderRangeInput("Quality Expected", "qualityNew", formData.qualityNew, "Low Quality", "High Quality")}
                {renderRangeInput("Time Expected", "timeNew", formData.timeNew, "Fast (1)", "Slow (4)")}
             </div>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 font-medium shadow-md transition-colors"
          >
            {isEditing ? 'Save Changes' : 'Create Dream'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DreamForm;