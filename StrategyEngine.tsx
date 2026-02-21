import { useState } from 'react';
type Phase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

type CycleEntry = {
  date: string;
  phase: Phase;
  symptoms: string[];
};

type EnergyEntry = {
  date: string;
  energyLevel: number;
};

type PerformanceEntry = {
  date: string;
  performance: number;
};


import { Target, Calendar, Zap, TrendingUp, AlertTriangle, CheckCircle2, Lightbulb, BarChart3, Clock, Users } from 'lucide-react';

type StrategyEngineProps = {
  cycleData: CycleEntry[];
  energyData: EnergyEntry[];
  performanceData: PerformanceEntry[];
};

type MacroStrategy = {
  title: string;
  timeframe: string;
  priority: 'high' | 'medium' | 'low';
  description: string;
  expectedOutcome: string;
  icon: typeof Target;
};

type MicroStrategy = {
  day: string;
  date: string;
  phase: string;
  energyPrediction: number;
  strategies: string[];
  trainingIntensity: 'high' | 'moderate' | 'light' | 'recovery';
  focus: string[];
};

export function StrategyEngine({ cycleData, energyData, performanceData }: StrategyEngineProps) {
  const [timeHorizon, setTimeHorizon] = useState<'week' | 'month' | 'quarter'>('month');
  const [activeView, setActiveView] = useState<'macro' | 'micro'>('macro');

  // Analyze performance patterns by cycle phase
  const analyzePhasePerformance = () => {
    const phaseStats = {
      menstrual: { performances: [] as number[], count: 0 },
      follicular: { performances: [] as number[], count: 0 },
      ovulation: { performances: [] as number[], count: 0 },
      luteal: { performances: [] as number[], count: 0 },
    };

    performanceData.forEach(perf => {
      const cycleEntry = cycleData.find(c => c.date === perf.date);
      if (cycleEntry) {
        const phase = cycleEntry.phase as Phase;
phaseStats[phase].performances.push(perf.performance);
phaseStats[phase].count++;

        phaseStats[cycleEntry.phase].count++;
      }
    });

    return {
      menstrual: phaseStats.menstrual.count > 0 ? phaseStats.menstrual.performances.reduce((a, b) => a + b, 0) / phaseStats.menstrual.count : 0,
      follicular: phaseStats.follicular.count > 0 ? phaseStats.follicular.performances.reduce((a, b) => a + b, 0) / phaseStats.follicular.count : 0,
      ovulation: phaseStats.ovulation.count > 0 ? phaseStats.ovulation.performances.reduce((a, b) => a + b, 0) / phaseStats.ovulation.count : 0,
      luteal: phaseStats.luteal.count > 0 ? phaseStats.luteal.performances.reduce((a, b) => a + b, 0) / phaseStats.luteal.count : 0,
    };
  };

  // Analyze energy patterns
  const analyzeEnergyPatterns = () => {
    if (energyData.length < 7) return { trend: 'insufficient', avgEnergy: 0, consistency: 0 };

    const recent7Days = energyData.slice(-7);
    const avgEnergy = recent7Days.reduce((sum, e) => sum + e.energyLevel, 0) / recent7Days.length;
    
    // Calculate consistency (lower standard deviation = more consistent)
    const variance = recent7Days.reduce((sum, e) => sum + Math.pow(e.energyLevel - avgEnergy, 2), 0) / recent7Days.length;
    const stdDev = Math.sqrt(variance);
    const consistency = Math.max(0, 100 - (stdDev * 10));

    // Determine trend
    const firstHalf = recent7Days.slice(0, 3).reduce((sum, e) => sum + e.energyLevel, 0) / 3;
    const secondHalf = recent7Days.slice(-3).reduce((sum, e) => sum + e.energyLevel, 0) / 3;
    const trend = secondHalf > firstHalf + 0.5 ? 'improving' : secondHalf < firstHalf - 0.5 ? 'declining' : 'stable';

    return { trend, avgEnergy, consistency };
  };

  // Generate macro-level strategies
  const generateMacroStrategies = (): MacroStrategy[] => {
    const strategies: MacroStrategy[] = [];
    const phasePerf = analyzePhasePerformance();
    const energyAnalysis = analyzeEnergyPatterns();

    // Strategy 1: Cycle-based periodization
    const bestPhase = Object.entries(phasePerf).sort((a, b) => b[1] - a[1])[0];
    strategies.push({
      title: 'Optimize Training Periodization',
      timeframe: timeHorizon === 'week' ? '7 days' : timeHorizon === 'month' ? '28 days' : '12 weeks',
      priority: 'high',
      description: `Schedule high-intensity sessions and competitions during ${bestPhase[0]} phase when performance peaks at ${bestPhase[1].toFixed(1)}/10. Reduce intensity during menstrual phase to 60-70% of peak load.`,
      expectedOutcome: 'Increase peak performance by 15-20% while reducing injury risk and overtraining',
      icon: Calendar,
    });

    // Strategy 2: Energy management
    if (energyAnalysis.trend === 'declining') {
      strategies.push({
        title: 'Recovery Protocol Activation',
        timeframe: '2-3 weeks',
        priority: 'high',
        description: 'Energy levels show declining trend. Implement enhanced recovery protocol: increase sleep target to 9 hours, add recovery sessions, reduce training volume by 20%.',
        expectedOutcome: 'Restore energy levels to optimal range (7+/10) and prevent burnout',
        icon: AlertTriangle,
      });
    } else if (energyAnalysis.avgEnergy >= 7) {
      strategies.push({
        title: 'Progressive Overload Window',
        timeframe: '3-4 weeks',
        priority: 'high',
        description: 'High sustained energy levels indicate capacity for increased training load. Gradually increase volume by 10% per week while monitoring recovery markers.',
        expectedOutcome: 'Build fitness and performance capacity during optimal readiness window',
        icon: TrendingUp,
      });
    }

    // Strategy 3: Performance consistency
    if (energyAnalysis.consistency < 60) {
      strategies.push({
        title: 'Consistency & Routine Building',
        timeframe: '4-6 weeks',
        priority: 'medium',
        description: 'Variable energy levels detected. Establish consistent sleep schedule (±30 min), standardize pre-training nutrition, and implement daily readiness checks.',
        expectedOutcome: 'Improve energy consistency by 30-40%, leading to more predictable performance',
        icon: Target,
      });
    }

    // Strategy 4: Strength phase timing
    const avgMenstrualPerf = phasePerf.menstrual;
    strategies.push({
      title: 'Strength Development Block',
      timeframe: timeHorizon === 'quarter' ? '4-6 weeks' : '2-3 weeks',
      priority: avgMenstrualPerf < 5 ? 'high' : 'medium',
      description: 'Schedule strength and hypertrophy-focused training during early follicular and menstrual phases when power output may be lower but recovery capacity is high.',
      expectedOutcome: 'Build foundational strength without compromising high-intensity performance windows',
      icon: BarChart3,
    });

    // Strategy 5: Competition timing
    if (phasePerf.ovulation > 7 || phasePerf.follicular > 7) {
      strategies.push({
        title: 'Strategic Competition Scheduling',
        timeframe: 'Season planning',
        priority: 'high',
        description: `Peak performance occurs during ${phasePerf.ovulation > phasePerf.follicular ? 'ovulation' : 'follicular'} phase. Align major competitions with this window when possible. Track cycle to predict optimal dates 2-3 months ahead.`,
        expectedOutcome: 'Maximize chance of peak performance at key competitions by 25-30%',
        icon: Target,
      });
    }

    return strategies.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  };

  // Generate micro-level daily strategies
  const generateMicroStrategies = (): MicroStrategy[] => {
    const strategies: MicroStrategy[] = [];
    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });

      // Predict cycle phase (simplified)
      const cycleEntry = cycleData.find(c => c.date === dateStr);
      const phase = cycleEntry?.phase || 'unknown';

      // Predict energy (based on recent patterns)
      const recentEnergy = energyData.slice(-7);
      const avgEnergy = recentEnergy.length > 0 
        ? recentEnergy.reduce((sum, e) => sum + e.energyLevel, 0) / recentEnergy.length 
        : 7;

      // Determine training intensity
      let trainingIntensity: 'high' | 'moderate' | 'light' | 'recovery' = 'moderate';
      let dailyStrategies: string[] = [];
      let focus: string[] = [];

      if (phase === 'menstrual') {
        trainingIntensity = cycleEntry?.symptoms.includes('Cramps') ? 'light' : 'moderate';
        dailyStrategies = [
          'Focus on technique work rather than max intensity',
          'Include mobility and flexibility exercises',
          'Stay hydrated and consume iron-rich foods',
          'Allow for extra rest between sets',
        ];
        focus = ['Technique', 'Mobility', 'Nutrition'];
      } else if (phase === 'follicular') {
        trainingIntensity = 'high';
        dailyStrategies = [
          'Optimal time for skill acquisition and learning new patterns',
          'Schedule high-intensity interval training',
          'Focus on speed and power development',
          'Capitalize on improved recovery capacity',
        ];
        focus = ['Skill Development', 'Speed Work', 'Power Training'];
      } else if (phase === 'ovulation') {
        trainingIntensity = 'high';
        dailyStrategies = [
          'Peak strength and power output - test maxes or compete',
          'Schedule most demanding training sessions',
          'Excellent coordination and reaction time',
          'Consider this your "performance window"',
        ];
        focus = ['Competition', 'Max Efforts', 'Performance Tests'];
      } else if (phase === 'luteal') {
        trainingIntensity = 'moderate';
        dailyStrategies = [
          'Maintain intensity but reduce volume by 10-15%',
          'Focus on endurance and aerobic work',
          'Prioritize recovery and sleep quality',
          'Monitor for fatigue and adjust accordingly',
        ];
        focus = ['Endurance', 'Volume Training', 'Recovery'];
      } else {
        // Unknown phase - base on energy
        if (avgEnergy >= 7) {
          trainingIntensity = 'high';
          dailyStrategies = ['High energy detected - push intensity today', 'Focus on quality over quantity'];
          focus = ['High Intensity'];
        } else {
          trainingIntensity = 'moderate';
          dailyStrategies = ['Moderate session - maintain consistency', 'Listen to body signals'];
          focus = ['Consistency'];
        }
      }

      strategies.push({
        day: dayName,
        date: dateStr,
        phase: phase === 'unknown' ? 'Track cycle' : phase,
        energyPrediction: avgEnergy,
        strategies: dailyStrategies,
        trainingIntensity,
        focus,
      });
    }

    return strategies;
  };

  const macroStrategies = generateMacroStrategies();
  const microStrategies = generateMicroStrategies();

  const getIntensityColor = (intensity: string) => {
    switch (intensity) {
      case 'high': return 'bg-red-500/20 text-red-300 border-red-500/30';
      case 'moderate': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'light': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'recovery': return 'bg-green-500/20 text-green-300 border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <AlertTriangle className="w-5 h-5 text-red-400" />;
      case 'medium': return <Lightbulb className="w-5 h-5 text-yellow-400" />;
      case 'low': return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 border border-violet-500/30 shadow-lg shadow-violet-500/10">
        <div className="flex items-center gap-3 mb-2">
          <Target className="w-8 h-8 text-violet-400" />
          <h2 className="text-2xl font-bold text-white">AI Strategy Engine</h2>
        </div>
        <p className="text-gray-300">Data-driven macro and micro strategies to maximize performance output</p>
      </div>

      {/* View Toggle */}
      <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-4 border border-violet-500/30 shadow-lg shadow-violet-500/10">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveView('macro')}
            className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg transition-all ${
              activeView === 'macro'
                ? 'bg-gradient-to-r from-violet-600 to-violet-800 text-white shadow-lg shadow-violet-500/30'
                : 'bg-gray-800 text-gray-300 hover:bg-violet-900/30'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="font-semibold">Macro Strategies</span>
            <span className="text-xs">(Long-term)</span>
          </button>
          <button
            onClick={() => setActiveView('micro')}
            className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg transition-all ${
              activeView === 'micro'
                ? 'bg-gradient-to-r from-violet-600 to-violet-800 text-white shadow-lg shadow-violet-500/30'
                : 'bg-gray-800 text-gray-300 hover:bg-violet-900/30'
            }`}
          >
            <Clock className="w-5 h-5" />
            <span className="font-semibold">Micro Strategies</span>
            <span className="text-xs">(Daily)</span>
          </button>
        </div>
      </div>

      {/* Macro Strategies View */}
      {activeView === 'macro' && (
        <>
          {/* Time Horizon Selector */}
          <div className="bg-gradient-to-br from-gray-900 to-black rounded-xl p-4 border border-violet-500/30">
            <label className="block text-sm font-semibold text-gray-300 mb-3">Planning Horizon</label>
            <div className="grid grid-cols-3 gap-2">
              {(['week', 'month', 'quarter'] as const).map((horizon) => (
                <button
                  key={horizon}
                  onClick={() => setTimeHorizon(horizon)}
                  className={`px-4 py-2 rounded-lg border-2 transition-all ${
                    timeHorizon === horizon
                      ? 'border-violet-500 bg-violet-500/20 text-violet-300'
                      : 'border-gray-700 bg-gray-800 text-gray-400 hover:border-violet-500/50'
                  }`}
                >
                  {horizon === 'week' ? '1 Week' : horizon === 'month' ? '1 Month' : '3 Months'}
                </button>
              ))}
            </div>
          </div>

          {/* Macro Strategy Cards */}
          <div className="space-y-4">
            {macroStrategies.length === 0 ? (
              <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-8 border border-violet-500/30 text-center">
                <Lightbulb className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">
                  Keep tracking your data for at least 2 weeks to generate personalized macro strategies.
                </p>
              </div>
            ) : (
              macroStrategies.map((strategy, idx) => {
                const Icon = strategy.icon;
                return (
                  <div
                    key={idx}
                    className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 border-2 border-violet-500/30 shadow-lg shadow-violet-500/10 hover:shadow-xl hover:shadow-violet-500/20 transition-shadow"
                  >
                    <div className="flex items-start gap-4">
                      <div className="bg-violet-500/20 p-3 rounded-xl border border-violet-500/30">
                        <Icon className="w-6 h-6 text-violet-400" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-white">{strategy.title}</h3>
                          {getPriorityIcon(strategy.priority)}
                        </div>
                        <div className="flex items-center gap-4 mb-4">
                          <span className="flex items-center gap-1 text-sm text-gray-400">
                            <Clock className="w-4 h-4" />
                            {strategy.timeframe}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            strategy.priority === 'high' ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
                            strategy.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' :
                            'bg-green-500/20 text-green-300 border border-green-500/30'
                          }`}>
                            {strategy.priority.toUpperCase()} PRIORITY
                          </span>
                        </div>
                        <p className="text-gray-300 mb-4 leading-relaxed">{strategy.description}</p>
                        <div className="bg-violet-500/10 border border-violet-500/30 rounded-lg p-4">
                          <div className="flex items-start gap-2">
                            <TrendingUp className="w-5 h-5 text-violet-400 mt-0.5" />
                            <div>
                              <h4 className="text-sm font-semibold text-violet-300 mb-1">Expected Outcome</h4>
                              <p className="text-sm text-gray-300">{strategy.expectedOutcome}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* Micro Strategies View */}
      {activeView === 'micro' && (
        <>
          <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-4 border border-violet-500/30">
            <h3 className="text-lg font-bold text-white mb-1">7-Day Training Blueprint</h3>
            <p className="text-sm text-gray-400">Daily strategies optimized to your cycle and recovery state</p>
          </div>

          {/* Daily Strategy Cards */}
          <div className="space-y-3">
            {microStrategies.map((strategy, idx) => {
              const isToday = idx === 0;
              return (
                <div
                  key={idx}
                  className={`bg-gradient-to-br from-gray-900 to-black rounded-xl p-5 border-2 shadow-lg transition-all ${
                    isToday 
                      ? 'border-violet-500 shadow-violet-500/20' 
                      : 'border-violet-500/30 shadow-violet-500/5 hover:border-violet-500/50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-lg font-bold text-white">{strategy.day}</h4>
                        {isToday && (
                          <span className="px-2 py-0.5 bg-violet-600 text-white text-xs font-semibold rounded-full">
                            TODAY
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-400">{new Date(strategy.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                    <div className="text-right">
                      <div className={`inline-block px-3 py-1 rounded-full text-sm font-semibold border ${getIntensityColor(strategy.trainingIntensity)}`}>
                        {strategy.trainingIntensity.toUpperCase()}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="bg-violet-500/10 border border-violet-500/30 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar className="w-4 h-4 text-violet-400" />
                        <span className="text-xs font-semibold text-violet-300">Cycle Phase</span>
                      </div>
                      <p className="text-white font-semibold capitalize">{strategy.phase}</p>
                    </div>
                    <div className="bg-violet-500/10 border border-violet-500/30 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <Zap className="w-4 h-4 text-violet-400" />
                        <span className="text-xs font-semibold text-violet-300">Energy Prediction</span>
                      </div>
                      <p className="text-white font-semibold">{strategy.energyPrediction.toFixed(1)}/10</p>
                    </div>
                    <div className="bg-violet-500/10 border border-violet-500/30 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <Target className="w-4 h-4 text-violet-400" />
                        <span className="text-xs font-semibold text-violet-300">Training Focus</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {strategy.focus.map((f, i) => (
                          <span key={i} className="text-xs text-white bg-violet-600/40 px-2 py-0.5 rounded">
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h5 className="text-sm font-semibold text-violet-300 mb-2">Tactical Recommendations:</h5>
                    {strategy.strategies.map((strat, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-violet-400 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-gray-300">{strat}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Coach Collaboration Section */}
      <div className="bg-gradient-to-br from-violet-900/30 to-black rounded-2xl p-6 border-2 border-violet-500/50 shadow-lg shadow-violet-500/10">
        <div className="flex items-start gap-4">
          <div className="bg-violet-500/20 p-3 rounded-xl border border-violet-500/30">
            <Users className="w-6 h-6 text-violet-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white mb-2">Share with Your Coach</h3>
            <p className="text-gray-300 text-sm mb-4">
              These AI-generated strategies are most effective when discussed with your coach. They can adapt these insights to your specific sport, training plan, and competitive calendar.
            </p>
            <button className="px-4 py-2 bg-gradient-to-r from-violet-600 to-violet-800 text-white rounded-lg hover:shadow-lg hover:shadow-violet-500/30 transition-shadow text-sm font-semibold">
              Export Strategy Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
