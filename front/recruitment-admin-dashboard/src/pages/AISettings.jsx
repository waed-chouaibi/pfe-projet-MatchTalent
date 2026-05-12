import React, { useState } from 'react';
import { Save, RotateCcw } from 'lucide-react';

const AISettings = () => {
  const [settings, setSettings] = useState({
    skillsWeight: 40,
    experienceWeight: 35,
    educationWeight: 25,
  });

  const handleChange = (key, value) => {
    setSettings({ ...settings, [key]: value });
  };

  const handleSave = () => {
    alert('AI settings saved successfully!');
    console.log('Saved settings:', settings);
  };

  const handleReset = () => {
    setSettings({ skillsWeight: 40, experienceWeight: 35, educationWeight: 25 });
  };

  const total = settings.skillsWeight + settings.experienceWeight + settings.educationWeight;

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">AI Matching Settings</h2>
        <p className="text-gray-600 mt-1">Configure AI parameters for candidate-job matching</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Matching Parameters</h3>
          
          {total !== 100 && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">Total weight must equal 100%. Current total: {total}%</p>
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Skills Weight: {settings.skillsWeight}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.skillsWeight}
                onChange={(e) => handleChange('skillsWeight', parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Experience Weight: {settings.experienceWeight}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.experienceWeight}
                onChange={(e) => handleChange('experienceWeight', parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Education Weight: {settings.educationWeight}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.educationWeight}
                onChange={(e) => handleChange('educationWeight', parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>

          <div className="mt-6 flex space-x-3">
            <button onClick={handleSave} className="btn-primary flex items-center space-x-2">
              <Save size={18} />
              <span>Save Settings</span>
            </button>
            <button onClick={handleReset} className="btn-secondary flex items-center space-x-2">
              <RotateCcw size={18} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">How Matching Works</h3>
          <div className="space-y-4 text-gray-600">
            <p>The AI calculates a matching score based on three weighted factors:</p>
            <ul className="list-disc list-inside space-y-2">
              <li><strong>Skills Weight:</strong> How well candidate skills match job requirements</li>
              <li><strong>Experience Weight:</strong> Relevance of candidate's experience</li>
              <li><strong>Education Weight:</strong> Education level and field relevance</li>
            </ul>
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                💡 Tip: Adjust weights based on your platform's success metrics. Higher skills weight works best for technical roles.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AISettings;
