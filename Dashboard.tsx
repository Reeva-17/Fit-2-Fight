import { CycleEntry, EnergyEntry, PerformanceEntry } from './types';
import { Calendar, Zap, TrendingUp, AlertCircle, ChevronRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

type DashboardProps = {
  cycleData: CycleEntry[];
  energyData: EnergyEntry[];
  performanceData: PerformanceEntry[];
  onNavigate?: (tab: string) => void;
};

export function Dashboard({ cycleData, energyData, performanceData, onNavigate }: DashboardProps) {
  // Calculate current cycle phase
  const getCurrentPhase = () => {
    const today = new Date().toISOString().split('T')[0];
    const todayEntry = cycleData.find(entry => entry.date === today);
    if (todayEntry) return todayEntry.phase;

    // Estimate based on last menstrual entry
    const menstrualEntries = cycleData.filter(e => e.phase === 'menstrual').sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    
    if (menstrualEntries.length > 0) {
      const lastMenstrual = new Date(menstrualEntries[0].date);
      const daysSince = Math.floor((new Date().getTime() - lastMenstrual.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysSince <= 5) return 'menstrual';
      if (daysSince <= 13) return 'follicular';
      if (daysSince <= 17) return 'ovulation';
      if (daysSince <= 28) return 'luteal';
    }
    
    return 'unknown';
  };

  const currentPhase = getCurrentPhase();

  // Get phase info
  const getPhaseInfo = (phase: string) => {
    const phaseMap: Record<string, { color: string; bgColor: string; description: string; recommendations: string[] }> = {
      menstrual: {
        color: 'text-gray-700',
        bgColor: 'bg-gradient-to-br from-gray-100 to-white border-gray-300',
        description: 'Menstrual Phase',
        recommendations: ['Light exercise', 'Rest & recovery', 'Iron-rich foods']
      },
      follicular: {
        color: 'text-violet-700',
        bgColor: 'bg-gradient-to-br from-violet-100 to-white border-violet-300',
        description: 'Follicular Phase',
        recommendations: ['High-intensity training', 'Strength building', 'Peak score window']
      },
      ovulation: {
        color: 'text-violet-900',
        bgColor: 'bg-gradient-to-br from-violet-200 to-violet-50 border-violet-400',
        description: 'Ovulation Phase',
        recommendations: ['Maximum strength', 'Competition ready', 'Peak coordination']
      },
      luteal: {
        color: 'text-gray-800',
        bgColor: 'bg-gradient-to-br from-gray-200 to-gray-50 border-gray-400',
        description: 'Luteal Phase',
        recommendations: ['Moderate intensity', 'Endurance training', 'Monitor energy']
      },
      unknown: {
        color: 'text-gray-600',
        bgColor: 'bg-gradient-to-br from-gray-50 to-white border-gray-200',
        description: 'Phase Unknown',
        recommendations: ['Start tracking to see insights']
      }
    };
    return phaseMap[phase] || phaseMap.unknown;
  };

  const phaseInfo = getPhaseInfo(currentPhase);

  // Get recent energy trend
  const getRecentEnergyTrend = () => {
    const recent = energyData.slice(-7);
    if (recent.length < 2) return 'stable';
    const avg1 = recent.slice(0, Math.floor(recent.length / 2)).reduce((sum, e) => sum + e.energyLevel, 0) / Math.floor(recent.length / 2);
    const avg2 = recent.slice(Math.floor(recent.length / 2)).reduce((sum, e) => sum + e.energyLevel, 0) / Math.ceil(recent.length / 2);
    if (avg2 > avg1 + 1) return 'increasing';
    if (avg2 < avg1 - 1) return 'decreasing';
    return 'stable';
  };

  const energyTrend = getRecentEnergyTrend();

  // Chart data for last 14 days
  const getLast14DaysData = () => {
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const energy = energyData.find(e => e.date === dateStr);
      const score = performanceData.filter(p => p.date === dateStr);
      const avgPerformance = score.length > 0 
        ? score.reduce((sum, p) => sum + p.score, 0) / score.length 
        : null;

      days.push({
        date: dateStr,
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        energy: energy?.energyLevel || null,
        score: avgPerformance,
      });
    }
    return days;
  };

  const chartData = getLast14DaysData();

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 border border-violet-500/30 shadow-lg shadow-violet-500/10">
        <h2 className="text-2xl font-bold text-white mb-2">Welcome Back, Athlete!</h2>
        <p className="text-gray-300">Here's your score overview and cycle insights.</p>
      </div>

      {/* Current Phase Card */}
      <div className={`rounded-2xl p-6 border-2 shadow-lg ${phaseInfo.bgColor}`}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Calendar className={`w-6 h-6 ${phaseInfo.color}`} />
              <h3 className={`text-xl font-bold ${phaseInfo.color}`}>{phaseInfo.description}</h3>
            </div>
            <p className="text-gray-700">Your body is currently in the {currentPhase} phase</p>
          </div>
          <div className={`px-4 py-2 rounded-full ${phaseInfo.color} bg-white/60 font-semibold`}>
            Day {cycleData.filter(e => e.phase === 'menstrual').length > 0 ? 
              Math.floor((new Date().getTime() - new Date(cycleData.filter(e => e.phase === 'menstrual').sort((a, b) => 
                new Date(b.date).getTime() - new Date(a.date).getTime())[0]?.date || new Date()).getTime()) / (1000 * 60 * 60 * 24)) + 1 
              : '?'}
          </div>
        </div>
        <div className="mt-4">
          <p className="text-sm font-semibold text-gray-700 mb-2">Recommendations:</p>
          <div className="flex flex-wrap gap-2">
            {phaseInfo.recommendations.map((rec, idx) => (
              <span key={idx} className="px-3 py-1 bg-white/80 rounded-full text-sm text-gray-700">
                {rec}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-gray-900 to-black rounded-xl p-5 border border-violet-500/30 shadow-lg shadow-violet-500/10">
          <div className="flex items-center justify-between mb-3">
            <Zap className="w-8 h-8 text-violet-400" />
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
              energyTrend === 'increasing' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
              energyTrend === 'decreasing' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
              'bg-gray-500/20 text-gray-400 border border-gray-500/30'
            }`}>
              {energyTrend === 'increasing' ? '↑' : energyTrend === 'decreasing' ? '↓' : '→'} {energyTrend}
            </span>
          </div>
          <h4 className="text-sm font-semibold text-gray-400 mb-1">Avg Energy (7d)</h4>
          <p className="text-3xl font-bold text-white">
            {energyData.slice(-7).length > 0 
              ? (energyData.slice(-7).reduce((sum, e) => sum + e.energyLevel, 0) / energyData.slice(-7).length).toFixed(1)
              : '--'}<span className="text-lg text-gray-400">/10</span>
          </p>
        </div>

        <div className="bg-gradient-to-br from-gray-900 to-black rounded-xl p-5 border border-violet-500/30 shadow-lg shadow-violet-500/10">
          <div className="flex items-center justify-between mb-3">
            <TrendingUp className="w-8 h-8 text-violet-400" />
          </div>
          <h4 className="text-sm font-semibold text-gray-400 mb-1">Avg Performance (7d)</h4>
          <p className="text-3xl font-bold text-white">
            {performanceData.slice(-7).length > 0 
              ? (performanceData.slice(-7).reduce((sum, p) => sum + p.score, 0) / performanceData.slice(-7).length).toFixed(1)
              : '--'}<span className="text-lg text-gray-400">/10</span>
          </p>
        </div>

        <div className="bg-gradient-to-br from-gray-900 to-black rounded-xl p-5 border border-violet-500/30 shadow-lg shadow-violet-500/10">
          <div className="flex items-center justify-between mb-3">
            <AlertCircle className="w-8 h-8 text-violet-400" />
          </div>
          <h4 className="text-sm font-semibold text-gray-400 mb-1">Cycle Regularity</h4>
          <p className="text-3xl font-bold text-white">
            {cycleData.length >= 30 ? 'Regular' : cycleData.length >= 10 ? 'Tracking' : 'New'}
          </p>
        </div>
      </div>

      {/* Energy & Performance Chart */}
      <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 border border-violet-500/30 shadow-lg shadow-violet-500/10">
        <h3 className="text-lg font-bold text-white mb-4">14-Day Energy & Performance Trend</h3>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorPerformance" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#a78bfa" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="day" stroke="#9ca3af" style={{ fontSize: '12px' }} />
            <YAxis domain={[0, 10]} stroke="#9ca3af" style={{ fontSize: '12px' }} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'rgba(17, 24, 39, 0.95)', 
                border: '1px solid rgba(139, 92, 246, 0.3)',
                borderRadius: '8px',
                fontSize: '12px',
                color: '#fff'
              }}
            />
            <Area 
              type="monotone" 
              dataKey="energy" 
              stroke="#8b5cf6" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorEnergy)" 
              name="Energy Level"
              connectNulls
            />
            <Area 
              type="monotone" 
              dataKey="score" 
              stroke="#a78bfa" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorPerformance)" 
              name="Performance"
              connectNulls
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-violet-600 to-violet-800 rounded-xl p-6 text-white shadow-lg shadow-violet-500/20 cursor-pointer hover:shadow-xl hover:shadow-violet-500/30 transition-shadow" onClick={() => onNavigate?.('log')}>
          <h4 className="text-lg font-bold mb-2">Log Today's Data</h4>
          <p className="text-sm text-violet-100 mb-3">Track your cycle, energy, and score</p>
          <ChevronRight className="w-5 h-5" />
        </div>
        
        <div className="bg-gradient-to-br from-gray-800 to-black rounded-xl p-6 text-white shadow-lg shadow-black/20 cursor-pointer hover:shadow-xl hover:shadow-black/30 transition-shadow border border-violet-500/30" onClick={() => onNavigate?.('insights')}>
          <h4 className="text-lg font-bold mb-2">View AI Insights</h4>
          <p className="text-sm text-gray-300 mb-3">Get personalized recommendations</p>
          <ChevronRight className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}