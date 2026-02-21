import { useState } from 'react';
import { CycleEntry } from './types';
import { FormData } from './types';
import { Calendar, Plus, Droplet, X } from 'lucide-react';

type CycleTrackerProps = {
  cycleData: CycleEntry[];
  setCycleData: (data: CycleEntry[]) => void;
};

export function CycleTracker({ cycleData, setCycleData }: CycleTrackerProps) {
  const [showForm, setShowForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);
  const [showPhaseSelector, setShowPhaseSelector] = useState(false);
  const [formData, setFormData] = useState({
    phase: 'menstrual' as 'menstrual' | 'follicular' | 'ovulation' | 'luteal',
    flow: undefined as 'light' | 'medium' | 'heavy' | 'spotting' | undefined,
    symptoms: [] as string[],
  });

  const symptoms = [
    'Cramps', 'Bloating', 'Headache', 'Fatigue', 'Mood swings',
    'Breast tenderness', 'Back pain', 'Nausea', 'Increased energy',
    'Clear thinking', 'Strength peak', 'Irritability'
  ];

  const handleSubmit = () => {
    const existingIndex = cycleData.findIndex(e => e.date === selectedDate);
    const newEntry: CycleEntry = {
      id: existingIndex >= 0 ? cycleData[existingIndex].id : Date.now().toString(),
      date: selectedDate,
      phase: formData.phase,
      flow: formData.phase === 'menstrual' ? formData.flow : undefined,
      symptoms: formData.symptoms,
    };

    if (existingIndex >= 0) {
      const updated = [...cycleData];
      updated[existingIndex] = newEntry;
      setCycleData(updated);
    } else {
      setCycleData([...cycleData, newEntry]);
    }

    setShowForm(false);
    setFormData({ phase: 'menstrual', flow: undefined, symptoms: [] });
  };

  const handleCalendarDayClick = (day: number) => {
    const today = new Date();
    const dateStr = new Date(today.getFullYear(), today.getMonth(), day).toISOString().split('T')[0];
    setSelectedCalendarDate(dateStr);
    setShowPhaseSelector(true);
  };

  const handlePhaseSelect = (phase: 'menstrual' | 'follicular' | 'ovulation' | 'luteal') => {
    if (!selectedCalendarDate) return;

    const existingIndex = cycleData.findIndex(e => e.date === selectedCalendarDate);
    const newEntry: CycleEntry = {
  id:
    existingIndex >= 0
      ? cycleData[existingIndex].id
      : Date.now().toString(),
  date: selectedDate,
  phase: formData.phase,
  symptoms: formData.symptoms,
  ...(formData.phase === 'menstrual' &&
    formData.flow && { flow: formData.flow }),
};

    if (existingIndex >= 0) {
      const updated = [...cycleData];
      updated[existingIndex] = newEntry;
      setCycleData(updated);
    } else {
      setCycleData([...cycleData, newEntry]);
    }

    setShowPhaseSelector(false);
    setSelectedCalendarDate(null);
  };

  const handleRemoveEntry = (day: number) => {
    const today = new Date();
    const dateStr = new Date(today.getFullYear(), today.getMonth(), day).toISOString().split('T')[0];
    setCycleData(cycleData.filter(e => e.date !== dateStr));
  };

  const getCalendarDays = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  };

  const getDayData = (day: number) => {
    const today = new Date();
    const dateStr = new Date(today.getFullYear(), today.getMonth(), day).toISOString().split('T')[0];
    return cycleData.find(e => e.date === dateStr);
  };

  const getPhaseColor = (phase?: 'menstrual' | 'follicular' | 'ovulation' | 'luteal') => {
    if (!phase) return 'bg-white';
    const colorMap = {
      menstrual: 'bg-gray-200',
      follicular: 'bg-violet-200',
      ovulation: 'bg-violet-400',
      luteal: 'bg-gray-300',
    };
    return colorMap[phase];
  };

  const calendarDays = getCalendarDays();
  const today = new Date();
  const monthName = today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Calculate cycle stats
  const menstrualDates = cycleData
    .filter(e => e.phase === 'menstrual')
    .map(e => new Date(e.date))
    .sort((a, b) => b.getTime() - a.getTime());

  const averageCycleLength = menstrualDates.length >= 2 ? 
    Math.round(menstrualDates.slice(0, -1).reduce((sum, date, idx) => {
      const diff = (menstrualDates[idx].getTime() - menstrualDates[idx + 1].getTime()) / (1000 * 60 * 60 * 24);
      return sum + diff;
    }, 0) / (menstrualDates.length - 1)) : null;

  const nextPredictedPeriod = menstrualDates.length > 0 && averageCycleLength ? 
    new Date(menstrualDates[0].getTime() + averageCycleLength * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 border border-violet-500/30 shadow-lg shadow-violet-500/10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Cycle Tracker</h2>
            <p className="text-gray-300">Monitor your menstrual cycle and symptoms</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-violet-800 text-white rounded-lg hover:shadow-lg hover:shadow-violet-500/30 transition-shadow"
          >
            <Plus className="w-4 h-4" />
            Log Entry
          </button>
        </div>

        {/* Cycle Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="bg-violet-500/20 rounded-lg p-4 border border-violet-500/30">
            <p className="text-sm text-violet-300 font-semibold mb-1">Avg Cycle Length</p>
            <p className="text-2xl font-bold text-white">
              {averageCycleLength ? `${averageCycleLength} days` : 'Track more'}
            </p>
          </div>
          <div className="bg-violet-500/20 rounded-lg p-4 border border-violet-500/30">
            <p className="text-sm text-violet-300 font-semibold mb-1">Next Predicted Period</p>
            <p className="text-2xl font-bold text-white">
              {nextPredictedPeriod || 'Track more'}
            </p>
          </div>
          <div className="bg-violet-500/20 rounded-lg p-4 border border-violet-500/30">
            <p className="text-sm text-violet-300 font-semibold mb-1">Total Cycles Tracked</p>
            <p className="text-2xl font-bold text-white">{menstrualDates.length}</p>
          </div>
        </div>
      </div>

      {/* Entry Form */}
      {showForm && (
        <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 border border-violet-500/30 shadow-lg shadow-violet-500/10">
          <h3 className="text-lg font-bold text-white mb-4">Log Cycle Entry</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-violet-500/30 text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Cycle Phase</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {(['menstrual', 'follicular', 'ovulation', 'luteal'] as const).map((phase) => (
                  <button
                    key={phase}
                    onClick={() => setFormData({ ...formData, phase })}
                    className={`px-4 py-2 rounded-lg border-2 transition-all ${
                      formData.phase === phase
                        ? 'border-violet-500 bg-violet-500/20 text-violet-300'
                        : 'border-gray-700 bg-gray-800 text-gray-400 hover:border-violet-500/50'
                    }`}
                  >
                    {phase.charAt(0).toUpperCase() + phase.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {formData.phase === 'menstrual' && (
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">Flow Intensity</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['spotting', 'light', 'medium', 'heavy'] as const).map((flow) => (
                    <button
                      key={flow}
                      onClick={() => setFormData({ ...formData, flow })}
                      className={`px-4 py-2 rounded-lg border-2 transition-all ${
                        formData.flow === flow
                          ? 'border-red-500 bg-red-500/20 text-red-300'
                          : 'border-gray-700 bg-gray-800 text-gray-400 hover:border-red-500/50'
                      }`}
                    >
                      {flow.charAt(0).toUpperCase() + flow.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Symptoms</label>
              <div className="flex flex-wrap gap-2">
                {symptoms.map((symptom) => (
                  <button
                    key={symptom}
                    onClick={() => {
                      if (formData.symptoms.includes(symptom)) {
                        setFormData({
                          ...formData,
                          symptoms: formData.symptoms.filter(s => s !== symptom)
                        });
                      } else {
                        setFormData({
                          ...formData,
                          symptoms: [...formData.symptoms, symptom]
                        });
                      }
                    }}
                    className={`px-3 py-1 rounded-full text-sm transition-all ${
                      formData.symptoms.includes(symptom)
                        ? 'bg-violet-600 text-white'
                        : 'bg-gray-800 text-gray-400 hover:bg-violet-500/20 border border-gray-700'
                    }`}
                  >
                    {symptom}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleSubmit}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-violet-600 to-violet-800 text-white rounded-lg hover:shadow-lg hover:shadow-violet-500/30 transition-shadow"
              >
                Save Entry
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors border border-gray-700"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Calendar View */}
      <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 border border-violet-500/30 shadow-lg shadow-violet-500/10">
        <h3 className="text-lg font-bold text-white mb-4">{monthName}</h3>
        
        <div className="grid grid-cols-7 gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
              {day}
            </div>
          ))}
          
          {calendarDays.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="aspect-square" />;
            }
            
            const dayData = getDayData(day);
            const isToday = day === today.getDate();
            
            return (
              <div
                key={day}
                className={`aspect-square rounded-lg border-2 p-2 cursor-pointer transition-all hover:shadow-md ${
                  isToday ? 'border-purple-500' : 'border-gray-200'
                } ${getPhaseColor(dayData?.phase)}`}
                onClick={() => handleCalendarDayClick(day)}
              >
                <div className="text-sm font-semibold text-gray-800">{day}</div>
                {dayData && (
                  <div className="mt-1 flex items-center justify-center">
                    {dayData.flow && (
                      <Droplet className="w-3 h-3 text-red-600" />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-6 flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-200 rounded"></div>
            <span className="text-sm text-gray-400">Menstrual</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-violet-200 rounded"></div>
            <span className="text-sm text-gray-400">Follicular</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-violet-400 rounded"></div>
            <span className="text-sm text-gray-400">Ovulation</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-300 rounded"></div>
            <span className="text-sm text-gray-400">Luteal</span>
          </div>
        </div>
      </div>

      {/* Phase Selector */}
      {showPhaseSelector && (
        <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-6 border border-violet-500/30 shadow-lg shadow-violet-500/10">
          <h3 className="text-lg font-bold text-white mb-4">Select Phase</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Date</label>
              <input
                type="date"
                value={selectedCalendarDate || ''}
                readOnly
                className="w-full px-4 py-2 bg-gray-800 border border-violet-500/30 text-white rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Cycle Phase</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {(['menstrual', 'follicular', 'ovulation', 'luteal'] as const).map((phase) => (
                  <button
                    key={phase}
                    onClick={() => handlePhaseSelect(phase)}
                    className={`px-4 py-2 rounded-lg border-2 transition-all ${
                      formData.phase === phase
                        ? 'border-violet-500 bg-violet-500/20 text-violet-300'
                        : 'border-gray-700 bg-gray-800 text-gray-400 hover:border-violet-500/50'
                    }`}
                  >
                    {phase.charAt(0).toUpperCase() + phase.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleRemoveEntry(today.getDate())}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-red-600 to-red-800 text-white rounded-lg hover:shadow-lg hover:shadow-red-500/30 transition-shadow"
              >
                Remove Entry
              </button>
              <button
                onClick={() => setShowPhaseSelector(false)}
                className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors border border-gray-700"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}