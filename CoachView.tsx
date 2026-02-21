import { useState } from 'react';
import { CycleEntry, EnergyEntry, PerformanceEntry, PrivacySettings } from './types';
import { Users, TrendingUp, Calendar, AlertTriangle, Lock, Eye, EyeOff, Download, Target, Award, BarChart3, Brain, Clipboard } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar } from 'recharts';

type CoachViewProps = {
  cycleData: CycleEntry[];
  energyData: EnergyEntry[];
  performanceData: PerformanceEntry[];
  privacySettings: PrivacySettings;
};

export function CoachView({
  cycleData,
  energyData,
  performanceData,
  privacySettings,
}: CoachViewProps) {
  const [selectedView, setSelectedView] = useState<'overview' | 'detailed' | 'reports'>('overview');

  // Generate coach insights
  const generateCoachRecommendations = () => {
    const recommendations: {
      type: 'alert' | 'info' | 'success';
      title: string;
      description: string;
    }[] = [];

    // Check recent energy trend
    const recentEnergy = energyData.slice(-7);
    if (recentEnergy.length >= 5) {
      const avgEnergy = recentEnergy.reduce((sum, e) => sum + e.energyLevel, 0) / recentEnergy.length;
      if (avgEnergy < 5) {
        recommendations.push({
          type: 'alert',
          title: 'Low Energy Alert',
          description: `Athlete showing consistently low energy (${avgEnergy.toFixed(1)}/10). Consider reducing training load or providing additional rest day.`,
        });
      }
    }

    // Check score decline
    const recentPerf = performanceData.slice(-5);
    if (recentPerf.length >= 3) {
      const trend = recentPerf.slice(-3).reduce((sum, p) => sum + p.score, 0) / 3 -
                    recentPerf.slice(0, 2).reduce((sum, p) => sum + p.score, 0) / 2;
      if (trend < -1.5) {
        recommendations.push({
          type: 'alert',
          title: 'Performance Decline Detected',
          description: 'Performance has dropped in recent sessions. May indicate overtraining or need for recovery.',
        });
      }
    }

    // Cycle-based training suggestions
    const today = new Date().toISOString().split('T')[0];
    const currentCycle = cycleData.find(c => c.date === today);
    if (currentCycle) {
      if (currentCycle.phase === 'follicular' || currentCycle.phase === 'ovulation') {
        recommendations.push({
          type: 'success',
          title: 'Optimal Training Window',
          description: `Athlete is in ${currentCycle.phase} phase - ideal for high-intensity training and competition.`,
        });
      } else if (currentCycle.phase === 'menstrual') {
        recommendations.push({
          type: 'info',
          title: 'Modified Training Recommended',
          description: 'Athlete in menstrual phase. Consider lower intensity, focus on technique and strategy.',
        });
      }
    }

    return recommendations;
  };

  const recommendations = generateCoachRecommendations();

  // Get score trend data
  const getPerformanceTrendData = () => {
    const last30Days = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const energy = energyData.find(e => e.date === dateStr);
      const perfs = performanceData.filter(p => p.date === dateStr);
      const avgPerf = perfs.length > 0 ? perfs.reduce((sum, p) => sum + p.score, 0) / perfs.length : null;

      last30Days.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        energy: energy?.energyLevel || null,
        score: avgPerf,
      });
    }
    return last30Days;
  };

  const trendData = getPerformanceTrendData();

  // Calculate athlete stats
  const athleteStats = {
    avgEnergy: energyData.length > 0 
      ? (energyData.reduce((sum, e) => sum + e.energyLevel, 0) / energyData.length).toFixed(1)
      : '--',
    avgPerformance: performanceData.length > 0
      ? (performanceData.reduce((sum, p) => sum + p.score, 0) / performanceData.length).toFixed(1)
      : '--',
    totalWorkouts: performanceData.length,
    consistencyScore: energyData.length >= 7 
      ? Math.round((energyData.slice(-7).length / 7) * 100)
      : '--',
  };

  if (!privacySettings.shareWithCoach) {
    return (
      <div className="space-y-6">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100 shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <Lock className="w-8 h-8 text-gray-400" />
            <h2 className="text-2xl font-bold text-gray-800">Coach View</h2>
          </div>
          <p className="text-gray-600">Share score insights with your coach</p>
        </div>

        <div className="bg-gray-50 rounded-2xl p-12 border-2 border-gray-200 text-center">
          <EyeOff className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">Coach Sharing Disabled</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Enable coach sharing in Privacy Settings to allow your coach to view score insights and provide personalized guidance.
          </p>
          <p className="text-sm text-gray-500">
            Your privacy is our priority. You control what data is shared.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-8 h-8 text-purple-600" />
              <h2 className="text-2xl font-bold text-gray-800">Coach Decision Engine</h2>
            </div>
            <p className="text-gray-600">Performance insights and training recommendations</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors">
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 flex items-start gap-3">
        <Eye className="w-5 h-5 text-blue-600 mt-0.5" />
        <div>
          <h4 className="font-semibold text-blue-900 mb-1">Shared with coach</h4>
          <p className="text-sm text-blue-700">
            {privacySettings.anonymizeData 
              ? 'Personal cycle details are anonymized. Only score metrics are visible.'
              : 'Full score and cycle data is visible to coach.'}
          </p>
        </div>
      </div>

      {/* Athlete Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-5 border border-blue-100 shadow">
          <h4 className="text-sm font-semibold text-gray-600 mb-1">Avg Energy Level</h4>
          <p className="text-3xl font-bold text-gray-800">{athleteStats.avgEnergy}<span className="text-lg text-gray-500">/10</span></p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-5 border border-purple-100 shadow">
          <h4 className="text-sm font-semibold text-gray-600 mb-1">Avg Performance</h4>
          <p className="text-3xl font-bold text-gray-800">{athleteStats.avgPerformance}<span className="text-lg text-gray-500">/10</span></p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-5 border border-green-100 shadow">
          <h4 className="text-sm font-semibold text-gray-600 mb-1">Total Workouts</h4>
          <p className="text-3xl font-bold text-gray-800">{athleteStats.totalWorkouts}</p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-5 border border-pink-100 shadow">
          <h4 className="text-sm font-semibold text-gray-600 mb-1">Tracking Consistency</h4>
          <p className="text-3xl font-bold text-gray-800">
            {athleteStats.consistencyScore}<span className="text-lg text-gray-500">%</span>
          </p>
        </div>
      </div>

      {/* Coach Recommendations */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100 shadow-lg">
        <h3 className="text-lg font-bold text-gray-800 mb-4">AI-Powered Recommendations</h3>
        {recommendations.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            Athlete needs more data for personalized recommendations. Encourage consistent tracking.
          </p>
        ) : (
          <div className="space-y-3">
            {recommendations.map((rec, idx) => (
              <div
                key={idx}
                className={`rounded-lg p-4 border-2 ${
                  rec.type === 'alert' ? 'bg-red-50 border-red-200' :
                  rec.type === 'success' ? 'bg-green-50 border-green-200' :
                  'bg-blue-50 border-blue-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  {rec.type === 'alert' && <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />}
                  {rec.type === 'success' && <TrendingUp className="w-5 h-5 text-green-600 mt-0.5" />}
                  {rec.type === 'info' && <Calendar className="w-5 h-5 text-blue-600 mt-0.5" />}
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-800 mb-1">{rec.title}</h4>
                    <p className="text-sm text-gray-700">{rec.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Performance Trend Chart */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100 shadow-lg">
        <h3 className="text-lg font-bold text-gray-800 mb-4">30-Day Performance Trend</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="date" 
              stroke="#6b7280" 
              style={{ fontSize: '12px' }}
              interval="preserveStartEnd"
            />
            <YAxis domain={[0, 10]} stroke="#6b7280" style={{ fontSize: '12px' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="energy"
              stroke="#3b82f6"
              strokeWidth={2}
              name="Energy Level"
              dot={{ fill: '#3b82f6', r: 3 }}
              connectNulls
            />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#a855f7"
              strokeWidth={2}
              name="Performance"
              dot={{ fill: '#a855f7', r: 3 }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Training Load Management */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100 shadow-lg">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Training Load Suggestions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-5 border border-green-200">
            <h4 className="font-bold text-green-800 mb-2">High-Intensity Days</h4>
            <p className="text-sm text-green-700 mb-3">
              {privacySettings.anonymizeData 
                ? 'Optimize for days 7-17 of tracking cycle'
                : 'Follicular & Ovulation phases (days 6-16)'}
            </p>
            <ul className="text-sm text-green-700 space-y-1">
              <li>• Strength & power training</li>
              <li>• High-intensity intervals</li>
              <li>• Skill development</li>
              <li>• Competition preparation</li>
            </ul>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg p-5 border border-orange-200">
            <h4 className="font-bold text-orange-800 mb-2">Recovery Focus Days</h4>
            <p className="text-sm text-orange-700 mb-3">
              {privacySettings.anonymizeData 
                ? 'Days 1-5 and 25-28 of tracking cycle'
                : 'Menstrual & Late Luteal phases'}
            </p>
            <ul className="text-sm text-orange-700 space-y-1">
              <li>• Active recovery</li>
              <li>• Technique work</li>
              <li>• Flexibility training</li>
              <li>• Mental preparation</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Communication Guidelines */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-200 shadow-lg">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Coach Communication Guidelines</h3>
        <div className="space-y-3 text-sm text-gray-700">
          <p>
            <strong>✓ Supportive Approach:</strong> Normalize menstrual cycle impacts on score. 
            Create a safe space for open communication about well-being.
          </p>
          <p>
            <strong>✓ Individualized Planning:</strong> Use data to create personalized training plans 
            that work with the athlete's natural rhythms, not against them.
          </p>
          <p>
            <strong>✓ Performance Optimization:</strong> Schedule important competitions during predicted 
            high-readiness windows for competitive advantage.
          </p>
          <p>
            <strong>✓ Long-term Development:</strong> Track patterns over multiple cycles to identify 
            trends and optimize training periodization.
          </p>
        </div>
     </div>
    </div>
  );
}