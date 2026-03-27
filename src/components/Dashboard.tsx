import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { 
  Clock, 
  CheckCircle2, 
  TrendingUp, 
  Zap,
  DollarSign,
  Coins,
  Wallet,
  ArrowUpRight
} from 'lucide-react';
import { Task, FocusSession } from '../types';
import { format, subDays, isSameDay } from 'date-fns';
import { cn } from '../lib/utils';

interface DashboardProps {
  tasks: Task[];
  sessions: FocusSession[];
}

export const Dashboard: React.FC<DashboardProps> = ({ tasks, sessions }) => {
  const last7Days = Array.from({ length: 7 }, (_, i) => subDays(new Date(), 6 - i));
  
  const chartData = last7Days.map(date => {
    const daySessions = sessions.filter(s => isSameDay(new Date(s.startTime), date));
    return {
      day: format(date, 'EEE'),
      minutes: daySessions.reduce((acc, s) => acc + s.duration, 0),
    };
  });

  const totalFocusMinutes = sessions.reduce((acc, s) => acc + s.duration, 0);
  const tasksCompleted = tasks.filter(t => t.status === 'done').length;
  const streak = 5; // Mock streak for now

  // Estimated "Value Created" based on productivity ($50/hr focus time)
  const valueCreated = Math.round((totalFocusMinutes / 60) * 50);
  const hourlyRate = 50;

  const cards = [
    { 
      label: 'Focus Time', 
      value: `${Math.floor(totalFocusMinutes / 60)}h ${totalFocusMinutes % 60}m`, 
      icon: Clock, 
      color: 'text-indigo-600 dark:text-indigo-400', 
      bg: 'bg-indigo-50 dark:bg-indigo-500/10',
      trend: '+12%'
    },
    { 
      label: 'Tasks Done', 
      value: tasksCompleted, 
      icon: CheckCircle2, 
      color: 'text-emerald-600 dark:text-emerald-400', 
      bg: 'bg-emerald-50 dark:bg-emerald-500/10',
      trend: '+5'
    },
    { 
      label: 'Value Created', 
      value: `$${valueCreated}`, 
      icon: DollarSign, 
      color: 'text-amber-600 dark:text-amber-400', 
      bg: 'bg-amber-50 dark:bg-amber-500/10',
      trend: `+$${Math.round(hourlyRate * 0.8)} today`
    },
    { 
      label: 'Focus Streak', 
      value: `${streak} Days`, 
      icon: Zap, 
      color: 'text-rose-600 dark:text-rose-400', 
      bg: 'bg-rose-50 dark:bg-rose-500/10',
      trend: 'Personal Best!'
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">Welcome back, Focuser</h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">Here's how your productivity is translating into value today.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none cursor-pointer hover:bg-indigo-700 transition-all">
          <TrendingUp className="w-4 h-4" />
          <span className="text-sm font-bold">View Full Report</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="glass p-6 rounded-3xl group hover:scale-[1.02] transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className={cn("p-3 rounded-2xl", card.bg)}>
                <card.icon className={cn("w-6 h-6", card.color)} />
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-full">
                <ArrowUpRight className="w-3 h-3" />
                {card.trend}
              </div>
            </div>
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{card.label}</p>
            <p className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div className="lg:col-span-2 glass p-8 rounded-3xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Productivity Flow</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Focus minutes per day</p>
            </div>
            <select className="bg-zinc-50 dark:bg-zinc-800 border-none text-xs font-bold rounded-lg px-3 py-2 outline-hidden ring-1 ring-zinc-200 dark:ring-zinc-700">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-zinc-800" />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }}
                  dy={10}
                />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    backgroundColor: '#fff',
                    padding: '12px'
                  }}
                />
                <Bar dataKey="minutes" radius={[6, 6, 6, 6]} barSize={32}>
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={index === chartData.length - 1 ? '#4f46e5' : '#e2e8f0'} 
                      className={index === chartData.length - 1 ? '' : 'dark:fill-zinc-800'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Financial Insights */}
        <div className="glass p-8 rounded-3xl flex flex-col">
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-6">Wealth Insights</h3>
          
          <div className="space-y-6 flex-1">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-2xl">
                <Coins className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-zinc-900 dark:text-white">Efficiency Bonus</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">You're 15% more efficient today</p>
              </div>
              <div className="ml-auto font-bold text-emerald-600">+$12</div>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-zinc-900 dark:text-white">Projected Monthly</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Based on current focus flow</p>
              </div>
              <div className="ml-auto font-bold text-zinc-900 dark:text-white">$3.2k</div>
            </div>
          </div>

          <div className="mt-8 p-4 bg-indigo-600 rounded-2xl text-white">
            <p className="text-xs font-medium opacity-80">Total Value Generated</p>
            <p className="text-2xl font-bold mt-1">${valueCreated.toLocaleString()}</p>
            <div className="mt-4 h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full" style={{ width: '65%' }} />
            </div>
            <p className="text-[10px] mt-2 opacity-80">65% of your weekly goal reached</p>
          </div>
        </div>
      </div>
    </div>
  );
};
