import React, { useState, ChangeEvent } from 'react';
import { FarmerInput, SOIL_TYPES, LANGUAGES } from '../types';
import { Camera, MapPin, Loader2, Leaf, CloudSun } from 'lucide-react';

interface InputFormProps {
  onSubmit: (data: FarmerInput) => void;
  isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<FarmerInput>({
    farmer_name: '',
    location: '',
    language: 'Hindi',
    crop: '',
    sowing_date: '',
    soil_type: SOIL_TYPES[0],
    field_area: '',
    weather_forecast: {
      rainfall_mm: '',
      temperature: '',
      humidity: '',
      wind_speed: ''
    },
    market_prices: {
      crop: '',
      mandi_price_today: '',
      district_average: ''
    },
    image: null
  });

  const [activeSection, setActiveSection] = useState<number>(0);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name.startsWith('weather_')) {
      const field = name.replace('weather_', '');
      setFormData(prev => ({
        ...prev,
        weather_forecast: { ...prev.weather_forecast, [field]: value }
      }));
    } else if (name.startsWith('market_')) {
      const field = name.replace('market_', '');
      setFormData(prev => ({
        ...prev,
        market_prices: { ...prev.market_prices, [field]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, image: e.target.files![0] }));
    }
  };

  const prefillWeather = () => {
    // Mock weather data for demo purposes
    setFormData(prev => ({
      ...prev,
      weather_forecast: {
        rainfall_mm: '12',
        temperature: '32',
        humidity: '65',
        wind_speed: '10'
      }
    }));
  };

  const prefillMarket = () => {
    setFormData(prev => ({
      ...prev,
      market_prices: {
        ...prev.market_prices,
        mandi_price_today: '2100',
        district_average: '2050'
      }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const getPerKg = (val: string) => {
    const num = parseFloat(val);
    if (isNaN(num) || num === 0) return "";
    return `(₹${(num / 100).toFixed(2)} / kg)`;
  };

  // Sections for simple progressive disclosure
  const sections = [
    { title: "Farmer Details", icon: <MapPin className="w-5 h-5"/> },
    { title: "Crop Info", icon: <Leaf className="w-5 h-5"/> },
    { title: "Conditions", icon: <CloudSun className="w-5 h-5"/> },
  ];

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl overflow-hidden max-w-2xl mx-auto">
      
      {/* Header Tabs */}
      <div className="flex border-b border-gray-100">
        {sections.map((section, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveSection(idx)}
            className={`flex-1 py-4 text-sm font-medium flex justify-center items-center gap-2 transition-colors
              ${activeSection === idx 
                ? 'text-green-600 border-b-2 border-green-600 bg-green-50' 
                : 'text-gray-500 hover:text-gray-700'}`}
          >
            {section.icon}
            <span className="hidden sm:inline">{section.title}</span>
          </button>
        ))}
      </div>

      <div className="p-6">
        {/* Section 0: Basic Details */}
        <div className={activeSection === 0 ? 'block space-y-4 animate-fade-in' : 'hidden'}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Language for Advice</label>
            <select 
              name="language" 
              value={formData.language} 
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              {LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Farmer Name</label>
            <input 
              type="text" 
              name="farmer_name" 
              value={formData.farmer_name} 
              onChange={handleChange}
              placeholder="e.g. Ramesh Kumar"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location / Village</label>
            <input 
              type="text" 
              name="location" 
              value={formData.location} 
              onChange={handleChange}
              placeholder="e.g. Nagpur, Maharashtra"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              required
            />
          </div>
          <button 
            type="button" 
            onClick={() => setActiveSection(1)}
            className="w-full mt-4 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700"
          >
            Next: Crop Info
          </button>
        </div>

        {/* Section 1: Crop Details */}
        <div className={activeSection === 1 ? 'block space-y-4 animate-fade-in' : 'hidden'}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Crop Name</label>
            <input 
              type="text" 
              name="crop" 
              value={formData.crop} 
              onChange={handleChange}
              placeholder="e.g. Wheat, Cotton, Rice"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sowing Date</label>
              <input 
                type="date" 
                name="sowing_date" 
                value={formData.sowing_date} 
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Field Area</label>
              <input 
                type="text" 
                name="field_area" 
                value={formData.field_area} 
                onChange={handleChange}
                placeholder="e.g. 2 Acres"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Soil Type</label>
            <select 
              name="soil_type" 
              value={formData.soil_type} 
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            >
              {SOIL_TYPES.map(soil => <option key={soil} value={soil}>{soil}</option>)}
            </select>
          </div>
          
          <div>
             <label className="block text-sm font-medium text-gray-700 mb-2">Upload Crop Photo (Optional)</label>
             <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center justify-center text-gray-500">
                  <Camera className="w-8 h-8 mb-2 text-green-600" />
                  <span className="text-sm font-medium">
                    {formData.image ? formData.image.name : "Tap to take a photo of the crop"}
                  </span>
                  <span className="text-xs mt-1 text-gray-400">Helps detect pests & diseases</span>
                </div>
             </div>
          </div>

          <div className="flex gap-2 mt-4">
             <button 
              type="button" 
              onClick={() => setActiveSection(0)}
              className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200"
            >
              Back
            </button>
            <button 
              type="button" 
              onClick={() => setActiveSection(2)}
              className="flex-1 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700"
            >
              Next: Conditions
            </button>
          </div>
        </div>

        {/* Section 2: Environment */}
        <div className={activeSection === 2 ? 'block space-y-4 animate-fade-in' : 'hidden'}>
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-semibold text-gray-800">Weather Forecast</h3>
            <button type="button" onClick={prefillWeather} className="text-xs text-blue-600 hover:underline">
              Auto-fill (Demo)
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <input type="text" name="weather_rainfall_mm" placeholder="Rain (mm)" value={formData.weather_forecast.rainfall_mm} onChange={handleChange} className="p-3 border rounded-lg"/>
             <input type="text" name="weather_temperature" placeholder="Temp (°C)" value={formData.weather_forecast.temperature} onChange={handleChange} className="p-3 border rounded-lg"/>
             <input type="text" name="weather_humidity" placeholder="Humidity (%)" value={formData.weather_forecast.humidity} onChange={handleChange} className="p-3 border rounded-lg"/>
             <input type="text" name="weather_wind_speed" placeholder="Wind (km/h)" value={formData.weather_forecast.wind_speed} onChange={handleChange} className="p-3 border rounded-lg"/>
          </div>

          <div className="flex justify-between items-center mb-2 mt-4">
            <h3 className="font-semibold text-gray-800">Market Data</h3>
            <button type="button" onClick={prefillMarket} className="text-xs text-blue-600 hover:underline">
              Fetch Prices (Demo)
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
               <input 
                  type="text" 
                  name="market_mandi_price_today" 
                  placeholder="Price (₹/Quintal)" 
                  value={formData.market_prices.mandi_price_today} 
                  onChange={handleChange} 
                  className="w-full p-3 border rounded-lg"
               />
               {formData.market_prices.mandi_price_today && (
                 <p className="text-xs text-green-600 mt-1 font-medium text-right">
                    {getPerKg(formData.market_prices.mandi_price_today)}
                 </p>
               )}
             </div>
             <div>
               <input 
                  type="text" 
                  name="market_district_average" 
                  placeholder="Avg (₹/Quintal)" 
                  value={formData.market_prices.district_average} 
                  onChange={handleChange} 
                  className="w-full p-3 border rounded-lg"
               />
               {formData.market_prices.district_average && (
                 <p className="text-xs text-gray-500 mt-1 font-medium text-right">
                    {getPerKg(formData.market_prices.district_average)}
                 </p>
               )}
             </div>
          </div>

          <div className="flex gap-2 mt-6">
            <button 
              type="button" 
              onClick={() => setActiveSection(1)}
              className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200"
            >
              Back
            </button>
            <button 
              type="submit" 
              disabled={isLoading}
              className="flex-1 py-3 bg-green-700 text-white rounded-lg font-bold hover:bg-green-800 flex justify-center items-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                "Get Advisory"
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default InputForm;