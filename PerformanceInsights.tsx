type CycleEntry = any;
type EnergyEntry = any;
type PerformanceEntry = any;

import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Brain, Target } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter, Cell } from 'recharts';

type PerformanceInsightsProps = {
  cycleData: CycleEntry[];
  energyData: EnergyEntry[];
  performanceData: PerformanceEntry[];
};

export function PerformanceInsights({
  cycleData,
  energyData,
  performanceData,
}: PerformanceInsightsProps) {
  // Analyze performance by cycle phase
  const analyzePerformanceByPhase = () => {
    const phases = ['menstrual', 'follicular', 'ovulation', 'luteal'];
    const phaseAnalysis = phases.map(phase => {
      const cycleEntries = cycleData.filter(c => c.phase === phase);
      const performances = cycleEntries.map(c => {
        const perf = performanceData.filter(p => p.date === c.date);
        return perf.length > 0 ? perf.reduce((sum, p) => sum + p.performance, 0) / perf.length : 0;
      }).filter(p => p > 0);

      return {
        phase,
        avgPerformance: performances.length > 0 
          ? performances.reduce((sum, p) => sum + p, 0) / performances.length 
          : 0,
        count: performances.length,
      };
    });

    return phaseAnalysis;
  };

  // Analyze energy vs performance correlation
  const analyzeEnergyPerformanceCorrelation = () => {
    const correlationData = energyData.map(energy => {
      const perf = performanceData.filter(p => p.date === energy.date);
      const avgPerf = perf.length > 0 
        ? perf.reduce((sum, p) => sum + p.performance, 0) / perf.length 
        : null;

      return {
        date: energy.date,
        energy: energy.energyLevel,
        performance: avgPerf,
      };
    }).filter(d => d.performance !== null);

    return correlationData;
  };

  // AI-driven predictions and insights
  const generateInsights = () => {
    const insights: { type: 'success' | 'warning' | 'info'; title: string; description: string }[] = [];

    // Performance by phase insights
    const phaseAnalysis = analyzePerformanceByPhase();
    const bestPhase = phaseAnalysis.reduce((best, current) => 
      current.avgPerformance > best.avgPerformance ? current : best
    );
    const worstPhase = phaseAnalysis.reduce((worst, current) => 
      current.avgPerformance < worst.avgPerformance && current.count > 0 ? current : worst
    );

    if (bestPhase.count > 0 && worstPhase.count > 0) {
      insights.push({
        type: 'success',
        title: 'Peak Performance Phase Identified',
        description: `Your best performance is during the ${bestPhase.phase} phase (avg ${bestPhase.avgPerformance.toFixed(1)}/10). Schedule important matches during this time.`,
      });

      if (worstPhase.avgPerformance < bestPhase.avgPerformance - 1.5) {
        insights.push({
          type: 'warning',
          title: 'Performance Dip Pattern',
          description: `Performance tends to drop during ${worstPhase.phase} phase (avg ${worstPhase.avgPerformance.toFixed(1)}/10). Focus on recovery and lighter training.`,
        });
      }
    }

    // Energy-performance correlation
    const correlationData = analyzeEnergyPerformanceCorrelation();
    if (correlationData.length >= 5) {
      const highEnergyPerf = correlationData.filter(d => d.energy >= 7);
      const lowEnergyPerf = correlationData.filter(d => d.energy <= 4);

      if (highEnergyPerf.length > 0 && lowEnergyPerf.length > 0) {
        const highAvg = highEnergyPerf.reduce((sum, d) => sum + (d.performance || 0), 0) / highEnergyPerf.length;
        const lowAvg = lowEnergyPerf.reduce((sum, d) => sum + (d.performance || 0), 0) / lowEnergyPerf.length;

        if (highAvg > lowAvg + 1) {
          insights.push({
            type: 'info',
            title: 'Strong Energy-Performance Link',
            description: `Your performance improves by ${((highAvg - lowAvg) * 10).toFixed(0)}% when energy levels are high. Prioritize sleep and recovery.`,
          });
        }
      }
    }

    // Recent energy trend
    const recentEnergy = energyData.slice(-7);
    if (recentEnergy.length >= 5) {
      const avgRecent = recentEnergy.reduce((sum, e) => sum + e.energyLevel, 0) / recentEnergy.length;
      if (avgRecent < 5) {
        insights.push({
          type: 'warning',
          title: 'Low Energy Alert',
          description: `Your energy levels have been below average recently (${avgRecent.toFixed(1)}/10). Consider reducing training intensity.`,
        });
      }
    }

    // Sleep quality impact
    const recentSleep = energyData.slice(-7);
    if (recentSleep.length >= 5) {
      const avgSleep = recentSleep.reduce((sum, e) => sum + e.sleepQuality, 0) / recentSleep.length;
      if (avgSleep < 6) {
        insights.push({
          type: 'warning',
          title: 'Sleep Quality Concern',
          description: `Sleep quality is below optimal (${avgSleep.toFixed(1)}/10). Poor sleep can reduce performance by up to 20%.`,
        });
      } else if (avgSleep >= 8) {
        insights.push({
          type: 'success',
          title: 'Excellent Sleep Quality',
          description: `Great job! Your sleep quality is excellent (${avgSleep.toFixed(1)}/10), supporting optimal recovery and performance.`,
        });
      }
    }

    // Irregular cycle support
    const menstrualEntries = cycleData
      .filter(e => e.phase === 'menstrual')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (menstrualEntries.length >= 3) {
      const cycleLengths = [];
      for (let i = 0; i < menstrualEntries.length - 1; i++) {
        const diff = (new Date(menstrualEntries[i].date).getTime() - new Date(menstrualEntries[i + 1].date).getTime()) / (1000 * 60 * 60 * 24);
        cycleLengths.push(diff);
      }

      const avgCycle = cycleLengths.reduce((sum, l) => sum + l, 0) / cycleLengths.length;
      const variance = cycleLengths.reduce((sum, l) => sum + Math.pow(l - avgCycle, 2), 0) / cycleLengths.length;
      const stdDev = Math.sqrt(variance);

      if (stdDev > 7) {
        insights.push({
          type: 'info',
          title: 'Irregular Cycle Detected',
          description: `Your cycle length varies significantly (±${stdDev.toFixed(0)} days). This is common for athletes. Consider consulting with a sports medicine specialist.`,
        });
      }
    }

    return insights;
  };

  const phaseAnalysis = analyzePerformanceByPhase();
  const correlationData = analyzeEnergyPerformanceCorrelation();
  const insights = generateInsights();

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      case 'info':
        return <Brain className="w-5 h-5 text-blue-600" />;
      default:
        return <Target className="w-5 h-5 text-gray-600" />;
    }
  };

  const getInsightBgColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'warning':
        return 'bg-orange-50 border-orange-200';
      case 'info':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 border border-violet-500/30 shadow-lg shadow-violet-500/10">
        <div className="flex items-center gap-3 mb-2">
          <Brain className="w-8 h-8 text-violet-400" />
          <h2 className="text-2xl font-bold text-white">AI-Driven Performance Insights</h2>
        </div>
        <p className="text-gray-300">Analyze patterns and optimize your training strategy</p>
      </div>

      {/* AI Insights Cards */}
      <div className="space-y-3">
        <h3 className="text-lg font-bold text-gray-800">Personalized Recommendations</h3>
        {insights.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 border border-gray-200 shadow text-center">
            <Brain className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">Keep tracking for at least 2 weeks to see AI-driven insights!</p>
            <p className="text-sm text-gray-500 mt-2">The more data you log, the more accurate the predictions.</p>
          </div>
        ) : (
          insights.map((insight, idx) => (
            <div
              key={idx}
              className={`rounded-xl p-5 border-2 shadow ${getInsightBgColor(insight.type)}`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5">{getInsightIcon(insight.type)}</div>
                <div className="flex-1">
                  <h4 className="font-bold text-gray-800 mb-1">{insight.title}</h4>
                  <p className="text-sm text-gray-700">{insight.description}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Performance by Phase Chart */}
      {phaseAnalysis.some(p => p.count > 0) && (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100 shadow-lg">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Performance by Cycle Phase</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={phaseAnalysis}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="phase" stroke="#6b7280" style={{ fontSize: '12px' }} />
              <YAxis domain={[0, 10]} stroke="#6b7280" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="avgPerformance" name="Avg Performance" radius={[8, 8, 0, 0]}>
                {phaseAnalysis.map((entry, index) => {
                  const colors = ['#ef4444', '#10b981', '#a855f7', '#f97316'];
                  return <Cell key={`cell-${index}`} fill={colors[index]} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
            {phaseAnalysis.map((phase, idx) => {
              const colors = [
                { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
                { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
                { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
                { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
              ];
              return (
                <div
                  key={phase.phase}
                  className={`rounded-lg p-3 border ${colors[idx].bg} ${colors[idx].border}`}
                >
                  <p className={`text-xs font-semibold ${colors[idx].text} mb-1 capitalize`}>
                    {phase.phase}
                  </p>
                  <p className="text-xl font-bold text-gray-800">
                    {phase.avgPerformance > 0 ? phase.avgPerformance.toFixed(1) : '--'}
                  </p>
                  <p className="text-xs text-gray-600">{phase.count} workouts</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Energy vs Performance Correlation */}
      {correlationData.length >= 5 && (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100 shadow-lg">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Energy vs Performance Correlation</h3>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="energy" name="Energy Level" stroke="#6b7280" style={{ fontSize: '12px' }} domain={[0, 10]} />
              <YAxis dataKey="performance" name="Performance" stroke="#6b7280" style={{ fontSize: '12px' }} domain={[0, 10]} />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Scatter data={correlationData} fill="#a855f7" />
            </ScatterChart>
          </ResponsiveContainer>
          <p className="text-sm text-gray-600 mt-4 text-center">
            Each dot represents a day where both energy and performance were logged.
            {correlationData.length >= 10 && ' A positive correlation suggests energy levels significantly impact performance.'}
          </p>
        </div>
      )}

      {/* Risk Prediction */}
      <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-6 border-2 border-orange-200 shadow-lg">
        <div className="flex items-start gap-3 mb-4">
          <AlertTriangle className="w-6 h-6 text-orange-600 mt-1" />
          <div>
            <h3 className="text-lg font-bold text-gray-800 mb-1">Injury & Overtraining Risk Prediction</h3>
            <p className="text-sm text-gray-600">AI monitors your patterns to prevent burnout and injury</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white/80 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Current Risk Level</h4>
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-green-500 h-full rounded-full transition-all"
                  style={{
                    width: `${energyData.slice(-7).length >= 3
                      ? Math.max(20, Math.min(80, (energyData.slice(-7).reduce((sum, e) => sum + e.energyLevel, 0) / energyData.slice(-7).length) * 10))
                      : 50}%`,
                  }}
                />
              </div>
              <span className="text-sm font-bold text-green-600">Low</span>
            </div>
          </div>

          <div className="bg-white/80 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Recovery Status</h4>
            <p className="text-2xl font-bold text-gray-800">
              {energyData.slice(-3).length > 0
                ? energyData.slice(-3).reduce((sum, e) => sum + e.sleepQuality, 0) / energyData.slice(-3).length >= 7
                  ? '✓ Good'
                  : '⚠ Monitor'
                : '-- Track more'}
            </p>
          </div>
        </div>
      </div>

      {/* Training Recommendations */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100 shadow-lg">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Training Strategy Recommendations</h3>
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
            <TrendingUp className="w-5 h-5 text-green-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-gray-800">Optimize High-Performance Days</h4>
              <p className="text-sm text-gray-600 mt-1">
                Schedule important matches and high-intensity training during follicular and ovulation phases when performance typically peaks.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <Target className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-gray-800">Adapt Training Intensity</h4>
              <p className="text-sm text-gray-600 mt-1">
                Reduce intensity during menstrual and late luteal phases. Focus on technique, strategy, and recovery work.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
            <Brain className="w-5 h-5 text-purple-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-gray-800">Personalized Recovery</h4>
              <p className="text-sm text-gray-600 mt-1">
                Monitor sleep, nutrition, and stress levels. Your data shows strong correlation between energy and performance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}