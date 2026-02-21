import { useState } from 'react';
type CycleEntry = any;
type EnergyEntry = any;
type PerformanceEntry = any;

import { Trophy, Calendar, TrendingUp, AlertCircle, CheckCircle, Activity, Zap, Moon, Heart, Lightbulb, AlertTriangle } from 'lucide-react';

type MatchDayReadinessProps = {
  cycleData: CycleEntry[];
  energyData: EnergyEntry[];
  performanceData: PerformanceEntry[];
};

export function MatchDayReadiness({
  cycleData,
  energyData,
  performanceData,
}: MatchDayReadinessProps) {
  const [matchDate, setMatchDate] = useState(new Date().toISOString().split('T')[0]);

  // Calculate readiness score
  const calculateReadinessScore = (dateStr: string) => {
    let score = 50; // Base score
    const factors: { factor: string; impact: number; status: 'positive' | 'negative' | 'neutral' }[] = [];

    // Check cycle phase
    const cycleEntry = cycleData.find(c => c.date === dateStr);
    if (cycleEntry) {
      if (cycleEntry.phase === 'ovulation' || cycleEntry.phase === 'follicular') {
        score += 15;
        factors.push({ factor: 'Optimal cycle phase', impact: 15, status: 'positive' });
      } else if (cycleEntry.phase === 'menstrual') {
        score -= 10;
        factors.push({ factor: 'Menstrual phase', impact: -10, status: 'negative' });
      } else {
        score += 5;
        factors.push({ factor: 'Luteal phase', impact: 5, status: 'neutral' });
      }

      // Check for symptoms
      if (cycleEntry.symptoms.includes('Cramps') || cycleEntry.symptoms.includes('Fatigue')) {
        score -= 5;
        factors.push({ factor: 'Cycle symptoms present', impact: -5, status: 'negative' });
      }
    }

    // Check recent energy levels (3 days before match)
    const recentEnergy = energyData.filter(e => {
      const eDays = (new Date(dateStr).getTime() - new Date(e.date).getTime()) / (1000 * 60 * 60 * 24);
      return eDays >= 0 && eDays <= 3;
    });

    if (recentEnergy.length > 0) {
      const avgEnergy = recentEnergy.reduce((sum, e) => sum + e.energyLevel, 0) / recentEnergy.length;
      const energyImpact = (avgEnergy - 5) * 3;
      score += energyImpact;
      factors.push({
        factor: `Recent energy (${avgEnergy.toFixed(1)}/10)`,
        impact: energyImpact,
        status: avgEnergy >= 7 ? 'positive' : avgEnergy <= 4 ? 'negative' : 'neutral',
      });

      // Check sleep quality
      const avgSleep = recentEnergy.reduce((sum, e) => sum + e.sleepQuality, 0) / recentEnergy.length;
      const sleepImpact = (avgSleep - 5) * 2;
      score += sleepImpact;
      factors.push({
        factor: `Sleep quality (${avgSleep.toFixed(1)}/10)`,
        impact: sleepImpact,
        status: avgSleep >= 7 ? 'positive' : avgSleep <= 4 ? 'negative' : 'neutral',
      });
    }

    // Check recent performance trend
    const recentPerf = performanceData.filter(p => {
      const pDays = (new Date(dateStr).getTime() - new Date(p.date).getTime()) / (1000 * 60 * 60 * 24);
      return pDays >= 0 && pDays <= 7;
    });

    if (recentPerf.length >= 2) {
      const avgPerf = recentPerf.reduce((sum, p) => sum + p.performance, 0) / recentPerf.length;
      const perfImpact = (avgPerf - 5) * 2.5;
      score += perfImpact;
      factors.push({
        factor: `Recent performance (${avgPerf.toFixed(1)}/10)`,
        impact: perfImpact,
        status: avgPerf >= 7 ? 'positive' : avgPerf <= 4 ? 'negative' : 'neutral',
      });
    }

    return {
      score: Math.max(0, Math.min(100, score)),
      factors,
    };
  };

  const readiness = calculateReadinessScore(matchDate);

  const getReadinessLevel = (score: number) => {
    if (score >= 80) return { label: 'Excellent', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-500' };
    if (score >= 65) return { label: 'Good', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-500' };
    if (score >= 50) return { label: 'Moderate', color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-500' };
    return { label: 'Low', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-500' };
  };

  const level = getReadinessLevel(readiness.score);

  // Get upcoming predictions (next 14 days)
  const getUpcomingPredictions = () => {
    const predictions = [];
    for (let i = 0; i < 14; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      const { score } = calculateReadinessScore(dateStr);
      predictions.push({
        date: dateStr,
        day: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        score,
      });
    }
    return predictions;
  };

  const predictions = getUpcomingPredictions();

  // Calculate individual scores for breakdown
  const calculateIndividualScores = (dateStr: string) => {
    const cycleEntry = cycleData.find(c => c.date === dateStr);
    const recentEnergy = energyData.filter(e => {
      const eDays = (new Date(dateStr).getTime() - new Date(e.date).getTime()) / (1000 * 60 * 60 * 24);
      return eDays >= 0 && eDays <= 3;
    });
    const recentPerf = performanceData.filter(p => {
      const pDays = (new Date(dateStr).getTime() - new Date(p.date).getTime()) / (1000 * 60 * 60 * 24);
      return pDays >= 0 && pDays <= 7;
    });

    let cycleScore = 50;
    if (cycleEntry) {
      if (cycleEntry.phase === 'ovulation' || cycleEntry.phase === 'follicular') {
        cycleScore += 15;
      } else if (cycleEntry.phase === 'menstrual') {
        cycleScore -= 10;
      } else {
        cycleScore += 5;
      }

      // Check for symptoms
      if (cycleEntry.symptoms.includes('Cramps') || cycleEntry.symptoms.includes('Fatigue')) {
        cycleScore -= 5;
      }
    }

    let energyScore = 50;
    if (recentEnergy.length > 0) {
      const avgEnergy = recentEnergy.reduce((sum, e) => sum + e.energyLevel, 0) / recentEnergy.length;
      const energyImpact = (avgEnergy - 5) * 3;
      energyScore += energyImpact;

      // Check sleep quality
      const avgSleep = recentEnergy.reduce((sum, e) => sum + e.sleepQuality, 0) / recentEnergy.length;
      const sleepImpact = (avgSleep - 5) * 2;
      energyScore += sleepImpact;
    }

    let performanceScore = 50;
    if (recentPerf.length >= 2) {
      const avgPerf = recentPerf.reduce((sum, p) => sum + p.performance, 0) / recentPerf.length;
      const perfImpact = (avgPerf - 5) * 2.5;
      performanceScore += perfImpact;
    }

    return {
      cycleScore: Math.max(0, Math.min(100, cycleScore)),
      energyScore: Math.max(0, Math.min(100, energyScore)),
      performanceScore: Math.max(0, Math.min(100, performanceScore)),
    };
  };

  const individualScores = calculateIndividualScores(matchDate);

  const getPredictedPhase = (dateStr: string) => {
    const cycleEntry = cycleData.find(c => c.date === dateStr);
    return cycleEntry ? cycleEntry.phase : 'unknown';
  };

  const predictedPhase = getPredictedPhase(matchDate);

  // Generate recommendations based on readiness score
  const generateRecommendations = (score: number) => {
    const recommendations: string[] = [];
    if (score >= 80) {
      recommendations.push('You\'re in peak condition! This is an ideal time for competition. Trust your training and go for it.');
    } else if (score >= 65 && score < 80) {
      recommendations.push('You\'re in good shape for competition. Minor adjustments to recovery may help optimize performance.');
    } else if (score >= 50 && score < 65) {
      recommendations.push('You can compete, but consider managing expectations. Focus on strategy and pacing rather than peak performance.');
    } else {
      recommendations.push('Consider rescheduling if possible, or adjust your match strategy for lower intensity. Prioritize recovery this week.');
    }
    return recommendations;
  };

  const recommendations = generateRecommendations(readiness.score);

  // Identify risk factors
  const identifyRiskFactors = (factors: { factor: string; impact: number; status: 'positive' | 'negative' | 'neutral' }[]) => {
    const riskFactors: string[] = [];
    factors.forEach(factor => {
      if (factor.status === 'negative') {
        riskFactors.push(factor.factor);
      }
    });
    return riskFactors;
  };

  const riskFactors = identifyRiskFactors(readiness.factors);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 border border-violet-500/30 shadow-lg shadow-violet-500/10">
        <div className="flex items-center gap-3 mb-2">
          <Trophy className="w-8 h-8 text-violet-400" />
          <h2 className="text-2xl font-bold text-white">Match Day Readiness</h2>
        </div>
        <p className="text-gray-300">AI-powered performance prediction for your upcoming matches</p>
      </div>

      {/* Date Selector */}
      <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 border border-violet-500/30 shadow-lg shadow-violet-500/10">
        <label className="block text-sm font-semibold text-gray-300 mb-3">Select Match Date</label>
        <input
          type="date"
          value={matchDate}
          onChange={(e) => setMatchDate(e.target.value)}
          className="w-full px-4 py-3 bg-gray-800 border-2 border-violet-500/30 text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent text-lg"
        />
      </div>

      {/* Readiness Score */}
      <div className={`rounded-2xl p-8 border-2 shadow-xl ${
        readiness.score >= 80 ? 'bg-gradient-to-br from-green-900/40 to-black border-green-500/50 shadow-green-500/20' :
        readiness.score >= 60 ? 'bg-gradient-to-br from-yellow-900/40 to-black border-yellow-500/50 shadow-yellow-500/20' :
        'bg-gradient-to-br from-red-900/40 to-black border-red-500/50 shadow-red-500/20'
      }`}>
        <div className="text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Trophy className={`w-12 h-12 ${
              readiness.score >= 80 ? 'text-green-400' :
              readiness.score >= 60 ? 'text-yellow-400' :
              'text-red-400'
            }`} />
            <h3 className="text-3xl font-bold text-white">Match Readiness Score</h3>
          </div>
          
          <div className="mb-6">
            <div className={`text-8xl font-bold mb-2 ${
              readiness.score >= 80 ? 'text-green-400' :
              readiness.score >= 60 ? 'text-yellow-400' :
              'text-red-400'
            }`}>
              {readiness.score}%
            </div>
            <p className={`text-xl font-semibold ${
              readiness.score >= 80 ? 'text-green-300' :
              readiness.score >= 60 ? 'text-yellow-300' :
              'text-red-300'
            }`}>
              {readiness.score >= 80 ? 'Excellent - Peak Performance Expected' :
               readiness.score >= 60 ? 'Good - Ready with Minor Adjustments' :
               'Moderate - Consider Strategy Modifications'}
            </p>
          </div>

          <div className={`inline-block px-6 py-3 rounded-xl border-2 ${
            readiness.score >= 80 ? 'bg-green-500/20 border-green-500/50 text-green-300' :
            readiness.score >= 60 ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-300' :
            'bg-red-500/20 border-red-500/50 text-red-300'
          }`}>
            <p className="text-sm font-semibold">
              {readiness.score >= 80 ? 'Optimal time for competition' :
               readiness.score >= 60 ? 'Proceed with awareness and preparation' :
               'Consider if competition can be rescheduled'}
            </p>
          </div>
        </div>
      </div>

      {/* Breakdown Factors */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-gray-900 to-black rounded-xl p-5 border border-violet-500/30 shadow-lg shadow-violet-500/10">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-violet-400" />
              <h4 className="font-semibold text-white">Cycle Phase</h4>
            </div>
          </div>
          <p className={`text-2xl font-bold mb-2 ${
            individualScores.cycleScore >= 80 ? 'text-green-400' :
            individualScores.cycleScore >= 60 ? 'text-yellow-400' :
            'text-red-400'
          }`}>
            {individualScores.cycleScore}%
          </p>
          <p className="text-sm text-gray-300 capitalize">{predictedPhase} Phase</p>
        </div>

        <div className="bg-gradient-to-br from-gray-900 to-black rounded-xl p-5 border border-violet-500/30 shadow-lg shadow-violet-500/10">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-violet-400" />
              <h4 className="font-semibold text-white">Energy Level</h4>
            </div>
          </div>
          <p className={`text-2xl font-bold mb-2 ${
            individualScores.energyScore >= 80 ? 'text-green-400' :
            individualScores.energyScore >= 60 ? 'text-yellow-400' :
            'text-red-400'
          }`}>
            {individualScores.energyScore}%
          </p>
          <p className="text-sm text-gray-300">Based on 7-day trend</p>
        </div>

        <div className="bg-gradient-to-br from-gray-900 to-black rounded-xl p-5 border border-violet-500/30 shadow-lg shadow-violet-500/10">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-violet-400" />
              <h4 className="font-semibold text-white">Performance Trend</h4>
            </div>
          </div>
          <p className={`text-2xl font-bold mb-2 ${
            individualScores.performanceScore >= 80 ? 'text-green-400' :
            individualScores.performanceScore >= 60 ? 'text-yellow-400' :
            'text-red-400'
          }`}>
            {individualScores.performanceScore}%
          </p>
          <p className="text-sm text-gray-300">Recent performance data</p>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 border border-violet-500/30 shadow-lg shadow-violet-500/10">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Lightbulb className="w-6 h-6 text-violet-400" />
          AI-Powered Recommendations
        </h3>
        <div className="space-y-3">
          {recommendations.map((rec, idx) => (
            <div key={idx} className="flex items-start gap-3 p-4 bg-violet-500/10 border border-violet-500/30 rounded-lg">
              <CheckCircle className="w-5 h-5 text-violet-400 mt-0.5 flex-shrink-0" />
              <p className="text-gray-200">{rec}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Risk Factors */}
      {riskFactors.length > 0 && (
        <div className="bg-gradient-to-br from-red-900/20 to-black rounded-2xl p-6 border-2 border-red-500/50 shadow-lg shadow-red-500/10">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-red-400" />
            Risk Factors to Monitor
          </h3>
          <div className="space-y-3">
            {riskFactors.map((risk, idx) => (
              <div key={idx} className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-gray-200">{risk}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 14-Day Readiness Forecast */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-purple-100 shadow-lg">
        <h3 className="text-lg font-bold text-gray-800 mb-4">14-Day Readiness Forecast</h3>
        <div className="grid grid-cols-7 gap-2">
          {predictions.map((pred, idx) => {
            const predLevel = getReadinessLevel(pred.score);
            const isSelected = pred.date === matchDate;
            return (
              <div
                key={idx}
                onClick={() => setMatchDate(pred.date)}
                className={`cursor-pointer rounded-lg p-3 text-center transition-all hover:shadow-md ${
                  isSelected ? 'ring-2 ring-purple-500 shadow-lg' : ''
                } ${predLevel.bg} border-2 ${predLevel.border}`}
              >
                <div className="text-xs text-gray-600 mb-1">{pred.day.split(',')[0]}</div>
                <div className="text-xs text-gray-600 mb-2">{pred.day.split(',').slice(1).join(',')}</div>
                <div className={`text-xl font-bold ${predLevel.color}`}>{Math.round(pred.score)}</div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex items-center justify-center gap-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-50 border-2 border-green-500 rounded"></div>
            <span className="text-gray-600">Excellent (80+)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-blue-50 border-2 border-blue-500 rounded"></div>
            <span className="text-gray-600">Good (65-79)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-yellow-50 border-2 border-yellow-500 rounded"></div>
            <span className="text-gray-600">Moderate (50-64)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-50 border-2 border-red-500 rounded"></div>
            <span className="text-gray-600">Low (&lt;50)</span>
          </div>
        </div>
      </div>

      {/* Pre-Match Checklist */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-200 shadow-lg">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Pre-Match Optimization Checklist</h3>
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-3 bg-white/80 rounded-lg">
            <Moon className="w-5 h-5 text-purple-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-gray-800">Sleep 8+ hours</h4>
              <p className="text-sm text-gray-600">3 nights before the match for optimal recovery</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-white/80 rounded-lg">
            <Zap className="w-5 h-5 text-purple-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-gray-800">Monitor energy levels</h4>
              <p className="text-sm text-gray-600">Track daily and adjust training if energy drops below 6/10</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-white/80 rounded-lg">
            <Heart className="w-5 h-5 text-purple-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-gray-800">Nutrition & hydration</h4>
              <p className="text-sm text-gray-600">Iron-rich foods during menstrual phase, complex carbs before match</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-white/80 rounded-lg">
            <Activity className="w-5 h-5 text-purple-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-gray-800">Taper training</h4>
              <p className="text-sm text-gray-600">Reduce intensity 2-3 days before to ensure freshness</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}