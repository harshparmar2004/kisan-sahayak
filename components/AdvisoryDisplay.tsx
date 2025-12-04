import React, { useState } from 'react';
import { AdvisoryResponse } from '../types';
import { 
  Droplets, 
  Sprout, 
  Bug, 
  CloudRain, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2,
  Share2,
  Bookmark,
  Check
} from 'lucide-react';

interface AdvisoryDisplayProps {
  data: AdvisoryResponse;
  onReset: () => void;
  onSave?: () => void;
  isSaved?: boolean;
}

const AdvisoryDisplay: React.FC<AdvisoryDisplayProps> = ({ data, onReset, onSave, isSaved = false }) => {
  const [hasSaved, setHasSaved] = useState(isSaved);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Kisan Sahayak Advisory',
        text: `Quick Advice: ${data.quick_advisory}\n\nSummary:\n${data.summary.join('\n')}`,
        url: window.location.href,
      }).catch(console.error);
    } else {
      alert("Sharing is not supported on this browser.");
    }
  };

  const handleSaveClick = () => {
    if (onSave && !hasSaved) {
      onSave();
      setHasSaved(true);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Quick Advisory Banner */}
      <div className="bg-green-600 text-white p-4 rounded-xl shadow-lg transform hover:scale-[1.01] transition-transform">
        <h2 className="text-lg font-bold flex items-center gap-2 mb-2">
          <CheckCircle2 className="w-6 h-6" />
          Quick Action
        </h2>
        <p className="text-xl font-medium leading-relaxed">
          {data.quick_advisory}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Growth Stage */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-emerald-700 font-semibold mb-2">
            <Sprout className="w-5 h-5" />
            Growth Stage
          </div>
          <p className="text-gray-800">{data.growth_stage}</p>
        </div>

        {/* Weather Alert */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-orange-600 font-semibold mb-2">
            <CloudRain className="w-5 h-5" />
            Weather Alert
          </div>
          <p className="text-gray-800">{data.weather_alert}</p>
        </div>
      </div>

      {/* Main Advisory Cards */}
      <div className="space-y-4">
        {/* Irrigation */}
        <div className="bg-blue-50 p-4 rounded-xl border-l-4 border-blue-500">
          <h3 className="flex items-center gap-2 font-bold text-blue-900 mb-2">
            <Droplets className="w-5 h-5" />
            Irrigation (Water)
          </h3>
          <p className="text-blue-800">{data.irrigation}</p>
        </div>

        {/* Fertilizer */}
        <div className="bg-amber-50 p-4 rounded-xl border-l-4 border-amber-500">
          <h3 className="flex items-center gap-2 font-bold text-amber-900 mb-2">
            <AlertTriangle className="w-5 h-5" /> 
            Fertilizer
          </h3>
          <p className="text-amber-800">{data.fertilizer}</p>
        </div>

        {/* Pest & Disease */}
        <div className="bg-red-50 p-4 rounded-xl border-l-4 border-red-500">
          <h3 className="flex items-center gap-2 font-bold text-red-900 mb-2">
            <Bug className="w-5 h-5" />
            Pest & Disease
          </h3>
          <p className="text-red-800">{data.pest_and_disease}</p>
        </div>

        {/* Market */}
        <div className="bg-purple-50 p-4 rounded-xl border-l-4 border-purple-500">
          <h3 className="flex items-center gap-2 font-bold text-purple-900 mb-2">
            <TrendingUp className="w-5 h-5" />
            Market Insights
          </h3>
          <p className="text-purple-800">{data.market_advice}</p>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-gray-800 text-gray-100 p-6 rounded-xl shadow-md">
        <h3 className="font-bold text-lg mb-4 text-white">Summary</h3>
        <ul className="space-y-2">
          {data.summary.map((point, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="bg-green-500 rounded-full w-2 h-2 mt-2 flex-shrink-0" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Actions */}
      <div className="flex gap-4 pt-4 pb-8 flex-wrap">
        <button 
          onClick={onReset}
          className="flex-1 min-w-[120px] py-3 px-4 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
        >
          New Advisory
        </button>
        
        {onSave && (
          <button 
            onClick={handleSaveClick}
            disabled={hasSaved}
            className={`flex-1 min-w-[120px] py-3 px-4 rounded-lg font-semibold transition-colors flex justify-center items-center gap-2
              ${hasSaved 
                ? 'bg-emerald-100 text-emerald-800 cursor-default' 
                : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
          >
            {hasSaved ? (
              <>
                <Check className="w-5 h-5" />
                Saved
              </>
            ) : (
              <>
                <Bookmark className="w-5 h-5" />
                Save
              </>
            )}
          </button>
        )}

        <button 
          onClick={handleShare}
          className="flex-1 min-w-[120px] py-3 px-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex justify-center items-center gap-2"
        >
          <Share2 className="w-5 h-5" />
          Share
        </button>
      </div>
    </div>
  );
};

export default AdvisoryDisplay;