 type PrivacySettingsType = any;

import { Shield, Lock, Eye, Brain, AlertCircle, CheckCircle } from 'lucide-react';

type PrivacySettingsProps = {
  settings: PrivacySettingsType;
  setSettings: (settings: PrivacySettingsType) => void;
};

export function PrivacySettings({ settings, setSettings }: PrivacySettingsProps) {
  const toggleSetting = (key: keyof PrivacySettingsType) => {
    setSettings({
      ...settings,
      [key]: !settings[key],
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100 shadow-lg">
        <div className="flex items-center gap-3 mb-2">
          <Shield className="w-8 h-8 text-purple-600" />
          <h2 className="text-2xl font-bold text-gray-800">Privacy & Data Control</h2>
        </div>
        <p className="text-gray-600">You control your health data. Choose what to share and how it's used.</p>
      </div>

      {/* Privacy Notice */}
      <div className="bg-blue-50 rounded-2xl p-6 border-2 border-blue-200">
        <div className="flex items-start gap-3 mb-4">
          <Lock className="w-6 h-6 text-blue-600 mt-0.5" />
          <div>
            <h3 className="text-lg font-bold text-blue-900 mb-2">Privacy-First Design</h3>
            <p className="text-sm text-blue-800">
              All your data is stored locally on your device. AthleteSync does not collect, transmit, 
              or sell any personal health information. You are in complete control.
            </p>
          </div>
        </div>
        <div className="bg-white/60 rounded-lg p-4 mt-4">
          <h4 className="font-semibold text-blue-900 mb-2 text-sm">Important Notice</h4>
          <p className="text-xs text-blue-800">
            AthleteSync is designed for performance optimization and is not intended for collecting 
            personally identifiable information (PII) or securing sensitive medical data. For medical 
            concerns, always consult with qualified healthcare professionals.
          </p>
        </div>
      </div>

      {/* Settings */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100 shadow-lg">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Data Sharing Settings</h3>
        
        <div className="space-y-4">
          {/* Share with Coach */}
          <div className="border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start gap-3 flex-1">
                <Eye className="w-6 h-6 text-purple-600 mt-1" />
                <div>
                  <h4 className="font-bold text-gray-800 mb-1">Share with Coach</h4>
                  <p className="text-sm text-gray-600">
                    Allow your coach to view performance insights and receive AI-powered training recommendations.
                  </p>
                </div>
              </div>
              <button
                onClick={() => toggleSetting('shareWithCoach')}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                  settings.shareWithCoach ? 'bg-purple-500' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    settings.shareWithCoach ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            {settings.shareWithCoach && (
              <div className="ml-9 bg-green-50 rounded-lg p-3 border border-green-200">
                <div className="flex items-center gap-2 text-green-700 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  <span className="font-semibold">Enabled</span>
                </div>
                <p className="text-xs text-green-700 mt-1">
                  Coach can view performance metrics and receive training recommendations.
                </p>
              </div>
            )}
          </div>

          {/* Anonymize Data */}
          <div className="border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start gap-3 flex-1">
                <Lock className="w-6 h-6 text-purple-600 mt-1" />
                <div>
                  <h4 className="font-bold text-gray-800 mb-1">Anonymize Cycle Data</h4>
                  <p className="text-sm text-gray-600">
                    When sharing with coach, hide specific menstrual cycle details. Only show performance impact patterns.
                  </p>
                </div>
              </div>
              <button
                onClick={() => toggleSetting('anonymizeData')}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                  settings.anonymizeData ? 'bg-purple-500' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    settings.anonymizeData ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            {settings.anonymizeData && (
              <div className="ml-9 bg-blue-50 rounded-lg p-3 border border-blue-200">
                <div className="flex items-center gap-2 text-blue-700 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  <span className="font-semibold">Protected</span>
                </div>
                <p className="text-xs text-blue-700 mt-1">
                  Personal cycle details are hidden. Only performance trends are visible.
                </p>
              </div>
            )}
          </div>

          {/* AI Predictions */}
          <div className="border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start gap-3 flex-1">
                <Brain className="w-6 h-6 text-purple-600 mt-1" />
                <div>
                  <h4 className="font-bold text-gray-800 mb-1">Enable AI Predictions</h4>
                  <p className="text-sm text-gray-600">
                    Use your historical data to generate performance predictions and personalized recommendations.
                  </p>
                </div>
              </div>
              <button
                onClick={() => toggleSetting('allowPredictions')}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                  settings.allowPredictions ? 'bg-purple-500' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    settings.allowPredictions ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            {settings.allowPredictions && (
              <div className="ml-9 bg-purple-50 rounded-lg p-3 border border-purple-200">
                <div className="flex items-center gap-2 text-purple-700 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  <span className="font-semibold">Active</span>
                </div>
                <p className="text-xs text-purple-700 mt-1">
                  AI analyzes your patterns to predict readiness and optimize performance.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Data Storage Info */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100 shadow-lg">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Data Storage & Security</h3>
        
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-green-900 mb-1">Local Storage Only</h4>
              <p className="text-sm text-green-800">
                All data is stored locally on your device using browser storage. No cloud uploads or external servers.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-green-900 mb-1">No Third-Party Access</h4>
              <p className="text-sm text-green-800">
                Your health data is never shared with third parties, advertisers, or external services.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-green-900 mb-1">You Own Your Data</h4>
              <p className="text-sm text-green-800">
                Export, delete, or clear your data anytime. You maintain complete ownership and control.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100 shadow-lg">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Data Management</h3>
        
        <div className="space-y-3">
          <button className="w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-semibold">
            Export All Data (JSON)
          </button>
          
          <button className="w-full px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-semibold">
            Clear All Data
          </button>
        </div>

        <div className="mt-4 bg-yellow-50 rounded-lg p-4 border border-yellow-200">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-yellow-900 mb-1 text-sm">Backup Reminder</h4>
              <p className="text-xs text-yellow-800">
                Since data is stored locally, clearing browser data will delete your tracking history. 
                Export regularly to keep backups.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Support Resources */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-200 shadow-lg">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Privacy Resources</h3>
        
        <div className="space-y-3 text-sm text-gray-700">
          <p>
            <strong>Questions about privacy?</strong> AthleteSync is committed to protecting your personal 
            health information. We follow privacy-first principles in everything we build.
          </p>
          <p>
            <strong>Medical privacy:</strong> This app is for athletic performance optimization only. 
            For medical diagnosis or treatment, consult qualified healthcare professionals who follow 
            HIPAA and other medical privacy standards.
          </p>
          <p>
            <strong>Coach sharing:</strong> When you enable coach sharing, you decide exactly what data 
            is visible. Coaches see anonymized insights focused on optimizing your training, not personal details.
          </p>
        </div>
      </div>
    </div>
  );
}
