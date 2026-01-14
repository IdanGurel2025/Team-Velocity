import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import DreamForm from './components/DreamForm';
import DreamList from './components/DreamList';
import DreamDetailModal from './components/DreamDetailModal';
import { Dream } from './types';
import { INITIAL_DREAMS } from './data/initialData';
import { parseCSV } from './utils/csvParser';

function App() {
  const [dreams, setDreams] = useState<Dream[]>(INITIAL_DREAMS);
  const [currentView, setCurrentView] = useState<'dashboard' | 'list' | 'add' | 'edit'>('dashboard');
  const [selectedDream, setSelectedDream] = useState<Dream | null>(null);
  const [editingDream, setEditingDream] = useState<Dream | null>(null);
  const [initialModalTab, setInitialModalTab] = useState<'details' | 'quarters' | 'status'>('quarters');

  const handleSaveDream = (dream: Dream) => {
    setDreams((prev) => {
      const exists = prev.some(d => d.id === dream.id);
      if (exists) {
        return prev.map(d => d.id === dream.id ? dream : d);
      } else {
        return [...prev, { ...dream, subDreams: dream.subDreams || [], statusLogs: [] }];
      }
    });
    
    // If the updated dream is the one currently selected in modal (if modal is open or we go back to list), update it there too
    if (selectedDream && selectedDream.id === dream.id) {
        setSelectedDream(dream);
    }

    setEditingDream(null);
    setCurrentView('list'); // Return to list view after save
  };

  const handleUpdateDream = (updatedDream: Dream) => {
    // This is for the modal update
    setDreams((prev) => prev.map(d => d.id === updatedDream.id ? updatedDream : d));
    if (selectedDream && selectedDream.id === updatedDream.id) {
        setSelectedDream(updatedDream);
    }
  };

  const handleEditDream = (dream: Dream) => {
    setEditingDream(dream);
    setCurrentView('edit');
  };

  const handleImportCSV = async (file: File) => {
    const text = await file.text();
    const parsedDreams = parseCSV(text);
    if (parsedDreams.length > 0) {
      setDreams(parsedDreams);
      alert(`Successfully imported ${parsedDreams.length} dreams!`);
    } else {
      alert("Could not parse dreams from the file. Please check the format.");
    }
  };

  const handleDreamClick = (dream: Dream) => {
    setInitialModalTab('quarters');
    setSelectedDream(dream);
  };

  const handleLogStatusClick = (dream: Dream) => {
    setInitialModalTab('status');
    setSelectedDream(dream);
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard dreams={dreams} onDreamClick={handleDreamClick} />;
      case 'list':
        return (
          <DreamList 
            dreams={dreams} 
            onDreamClick={handleDreamClick} 
            onEdit={handleEditDream}
            onLogStatus={handleLogStatusClick}
          />
        );
      case 'add':
        return (
          <DreamForm 
            onSave={handleSaveDream} 
            onCancel={() => setCurrentView('dashboard')} 
          />
        );
      case 'edit':
        return (
          <DreamForm 
            initialData={editingDream}
            onSave={handleSaveDream}
            onCancel={() => {
              setEditingDream(null);
              setCurrentView('list');
            }} 
          />
        );
      default:
        return <Dashboard dreams={dreams} onDreamClick={handleDreamClick} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 relative">
      <Navbar 
        currentView={currentView} 
        onNavigate={(view) => {
          setEditingDream(null);
          setCurrentView(view);
        }} 
        onImport={handleImportCSV} 
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>

      {selectedDream && (
        <DreamDetailModal
          isOpen={!!selectedDream}
          dream={selectedDream}
          initialTab={initialModalTab}
          onClose={() => setSelectedDream(null)}
          onSave={handleUpdateDream}
        />
      )}

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}

export default App;