import React, { useState, useEffect } from 'react';
import InputForm from './components/InputForm';
import AdvisoryDisplay from './components/AdvisoryDisplay';
import ChatDrawer from './components/ChatDrawer';
import { FarmerInput, AdvisoryResponse, SavedAdvisory } from './types';
import { generateAdvisory } from './services/gemini';
import { Sprout, Clock, Trash2, MapPin, ChevronRight, User, Menu, X, MessageCircle, Bot } from 'lucide-react';

const App: React.FC = () => {
  const [advisory, setAdvisory] = useState<AdvisoryResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // State for saving functionality - Load from localStorage on init
  const [savedAdvisories, setSavedAdvisories] = useState<SavedAdvisory[]>(() => {
    try {
      const saved = localStorage.getItem('kisan_saved_advisories');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to load saved advisories", e);
      return [];
    }
  });
  
  const [lastInput, setLastInput] = useState<FarmerInput | null>(null);
  const [viewingSavedId, setViewingSavedId] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);

  // Save to localStorage whenever savedAdvisories changes
  useEffect(() => {
    try {
      localStorage.setItem('kisan_saved_advisories', JSON.stringify(savedAdvisories));
    } catch (e) {
      console.error("Failed to save to localStorage", e);
    }
  }, [savedAdvisories]);

  const handleFormSubmit = async (data: FarmerInput) => {
    setLoading(true);
    setError(null);
    setViewingSavedId(null);
    try {
      const result = await generateAdvisory(data);
      setAdvisory(result);
      setLastInput(data);
    } catch (err) {
      setError("Failed to generate advisory. Please try again. Ensure your API key is configured.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setAdvisory(null);
    setError(null);
    setViewingSavedId(null);
    setIsMenuOpen(false);
  };

  const handleSave = () => {
    if (!advisory || !lastInput) return;

    const newSaved: SavedAdvisory = {
      ...advisory,
      id: Date.now().toString(),
      timestamp: Date.now(),
      farmer_name: lastInput.farmer_name,
      crop: lastInput.crop,
      location: lastInput.location,
    };

    setSavedAdvisories(prev => [newSaved, ...prev]);
    setViewingSavedId(newSaved.id);
  };

  const handleDeleteSaved = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this advisory?")) {
      setSavedAdvisories(prev => prev.filter(item => item.id !== id));
      if (viewingSavedId === id) {
        handleReset();
      }
    }
  };

  const handleLoadSaved = (saved: SavedAdvisory) => {
    setAdvisory(saved);
    setViewingSavedId(saved.id);
    setIsMenuOpen(false); // Close menu on selection
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 pb-12 flex flex-col">
      {/* Header */}
      <header className="bg-green-700 text-white shadow-lg sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={handleReset}>
            <div className="bg-white p-2 rounded-full">
              <Sprout className="w-6 h-6 text-green-700" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Kisan Sahayak AI</h1>
              <p className="text-xs text-green-100 opacity-90">Smart Farming Assistant</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
             <button 
              onClick={() => setIsChatOpen(true)}
              className="p-2 bg-green-600 hover:bg-green-500 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-white/50 flex items-center gap-2 px-3"
              aria-label="Open AI Chat"
            >
              <Bot className="w-5 h-5" />
              <span className="text-sm font-medium hidden sm:inline">Ask AI</span>
            </button>

            <button 
              onClick={() => setIsMenuOpen(true)}
              className="p-2 hover:bg-green-600 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-white/50"
              aria-label="Open Saved Advisories"
            >
              <Menu className="w-7 h-7" />
            </button>
          </div>
        </div>
      </header>

      {/* Chat Drawer */}
      <ChatDrawer isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      {/* Saved History Drawer */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
            onClick={() => setIsMenuOpen(false)}
          />
          
          {/* Drawer Content */}
          <div className="relative w-[85vw] sm:w-96 bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-4 border-b flex justify-between items-center bg-green-50">
              <h2 className="font-bold text-lg text-green-900 flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Saved History
              </h2>
              <button 
                onClick={() => setIsMenuOpen(false)}
                className="p-2 text-gray-500 hover:bg-gray-200 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {savedAdvisories.length === 0 ? (
                <div className="text-center text-gray-500 py-10">
                  <Clock className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>No saved advisories yet.</p>
                  <p className="text-xs mt-1">Generate advice and click 'Save' to see it here.</p>
                </div>
              ) : (
                savedAdvisories.map(item => (
                  <div 
                    key={item.id}
                    onClick={() => handleLoadSaved(item)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer relative group
                      ${viewingSavedId === item.id 
                        ? 'bg-green-50 border-green-200 ring-1 ring-green-300' 
                        : 'bg-white border-gray-100 hover:shadow-md hover:border-green-200'}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-gray-800">{item.crop}</h4>
                      <button 
                        onClick={(e) => handleDeleteSaved(e, item.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <User className="w-3.5 h-3.5 text-gray-400" />
                        <span className="truncate">{item.farmer_name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        <span className="truncate">{item.location}</span>
                      </div>
                    </div>
                    
                    <div className="mt-3 flex justify-between items-center text-xs text-gray-400 border-t border-gray-100 pt-2">
                      <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                      <ChevronRight className="w-3 h-3" />
                    </div>
                  </div>
                ))
              )}
            </div>
            
            <div className="p-4 border-t bg-gray-50 text-center">
              <button 
                onClick={() => { handleReset(); }}
                className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex justify-center items-center gap-2"
              >
                <Sprout className="w-4 h-4" />
                New Advisory
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 flex-1 w-full">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg relative" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {!advisory ? (
          <div className="space-y-6">
            <div className="text-center max-w-lg mx-auto mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Get Your Personalized Crop Advisory</h2>
              <p className="text-gray-600">
                Fill in your crop details below to get instant, expert advice in your local language.
              </p>
            </div>
            <InputForm onSubmit={handleFormSubmit} isLoading={loading} />
          </div>
        ) : (
          <AdvisoryDisplay 
            data={advisory} 
            onReset={handleReset} 
            onSave={viewingSavedId ? undefined : handleSave}
            isSaved={!!viewingSavedId}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="text-center text-gray-500 text-sm py-6 mt-auto">
        <p>© {new Date().getFullYear()} Kisan Sahayak AI. Built to empower farmers.</p>
        <p className="text-xs mt-1">Disclaimer: AI generated advice. Always consult local experts for critical decisions.</p>
      </footer>
    </div>
  );
};

export default App;