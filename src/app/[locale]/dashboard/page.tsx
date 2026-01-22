'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  Calculator,
  Plus,
  Download,
  ShieldCheck,
  ChevronRight,
  CheckCircle2,
  Calendar,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AreaChart,
  Area,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency } from '@/lib/formatters';

const data = [
  { name: 'Jan', revenue: 2400 },
  { name: 'Fév', revenue: 1398 },
  { name: 'Mar', revenue: 9800 },
  { name: 'Avr', revenue: 3908 },
  { name: 'Mai', revenue: 4800 },
  { name: 'Juin', revenue: 3800 },
  { name: 'Juil', revenue: 4300 },
];

const MotionDiv = motion.div;

export default function DashboardPage() {
  const t = useTranslations('Dashboard');

  const totalRevenue = 18450;
  const cfeAmount = 420;
  const tvaThreshold = 39100;
  const tvaPercentage = 47;
  const tvaRemaining = 20600;
  const userName = 'Cédric';
  const city = 'Courbevoie (92)';

  const deadlines = [
    { date: '31 Jan', title: t('deadlines.urssaf'), urgent: true, daysLeft: 9 },
    { date: '28 Fév', title: t('deadlines.urssaf'), urgent: false },
    { date: '31 Mar', title: t('deadlines.urssaf'), urgent: false },
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 p-6 md:p-10 lg:p-12">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Professional Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-8 border-b border-slate-200">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Badge className="bg-indigo-600 text-white border-none py-1.5 px-4 rounded-lg font-bold text-[10px] tracking-widest uppercase">
                {t('badge')}
              </Badge>
              <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100 text-[10px] font-bold uppercase tracking-widest">
                <CheckCircle2 size={12} />
                {t('statusBadge')}
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
              {t('greeting', { name: userName })}
            </h1>
            <p className="text-lg text-slate-500 font-medium">
              {t('subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              className="h-12 px-6 rounded-xl border-slate-200 font-bold text-slate-600 hover:bg-white transition-all"
            >
              <Download size={18} className="mr-2" />
              {t('export')}
            </Button>
            <Button className="h-12 px-8 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 transition-all group">
              <Plus size={20} className="mr-2" />
              {t('addRevenue')}
            </Button>
          </div>
        </div>

        {/* Metric Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* CA Trailing 12 Months */}
          <div className="md:col-span-2 bg-white rounded-3xl p-8 border border-slate-200 saas-shadow-md space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                  {t('revenue.title')}
                </h2>
                <p className="text-4xl font-black text-slate-900">
                  {formatCurrency(totalRevenue)}
                </p>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold">
                <TrendingUp size={14} />
                {t('revenue.trend', { percent: '12.5', year: '2025' })}
              </div>
            </div>

            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f1f5f9"
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                      fontWeight: '700',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#4f46e5"
                    strokeWidth={4}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* CFE Estimation */}
          <div className="bg-white rounded-3xl p-8 border border-slate-200 saas-shadow-md flex flex-col justify-between group">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                  <Calculator size={24} />
                </div>
                <Badge variant="outline" className="border-slate-100 text-slate-400">
                  {t('cfe.estimated')}
                </Badge>
              </div>
              <div>
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                  {t('cfe.title', { year: '2026' })}
                </h2>
                <p className="text-4xl font-black text-slate-900">
                  {formatCurrency(cfeAmount)}
                </p>
                <p className="text-xs font-semibold text-slate-400 mt-2">
                  {t('cfe.location', { city })}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full h-12 rounded-xl mt-8 border-slate-200 font-bold text-slate-600 hover:bg-slate-50 transition-all"
            >
              {t('cfe.action')}
              <ChevronRight size={18} className="ml-2" />
            </Button>
          </div>

          {/* TVA Radar */}
          <div className="bg-white rounded-3xl p-8 border border-slate-200 saas-shadow-md space-y-8">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  {t('tva.title')}
                </h2>
                <p className="text-xl font-bold text-slate-900 italic">
                  {t('tva.status')}
                </p>
              </div>
              <ShieldCheck size={32} className="text-emerald-500" />
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-5xl font-black text-indigo-600">
                  {tvaPercentage}%
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {t('tva.threshold', { amount: formatCurrency(tvaThreshold) })}
                </span>
              </div>
              <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                <MotionDiv
                  initial={{ width: 0 }}
                  animate={{ width: `${tvaPercentage}%` }}
                  transition={{ duration: 1.5, ease: 'easeOut' }}
                  className="h-full bg-indigo-600 rounded-full"
                />
              </div>
            </div>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex gap-4">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-emerald-600 saas-shadow-sm flex-shrink-0">
                <CheckCircle2 size={18} />
              </div>
              <p className="text-xs text-emerald-800 font-semibold leading-relaxed">
                {t('tva.remaining', { amount: formatCurrency(tvaRemaining) })}
              </p>
            </div>
          </div>

          {/* Next Deadlines */}
          <div className="bg-white rounded-3xl p-8 border border-slate-200 saas-shadow-md space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                {t('deadlines.title')}
              </h2>
              <Calendar size={20} className="text-slate-300" />
            </div>

            <div className="space-y-6">
              {deadlines.map((deadline, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center font-bold text-xs ${
                        deadline.urgent
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-50 text-slate-400 group-hover:bg-slate-100'
                      }`}
                    >
                      <span>{deadline.date.split(' ')[0]}</span>
                      <span className="text-[8px] uppercase">
                        {deadline.date.split(' ')[1]}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-900">
                        {deadline.title}
                      </p>
                      {deadline.urgent && deadline.daysLeft && (
                        <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider">
                          {t('deadlines.urgent', { days: deadline.daysLeft })}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight
                    size={16}
                    className="text-slate-200 group-hover:text-slate-900 transition-colors"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Actions / Export Belt */}
          <div className="bg-slate-900 rounded-3xl p-8 flex flex-col justify-between text-white group cursor-pointer hover:bg-slate-950 transition-colors shadow-xl shadow-slate-200">
            <div className="space-y-6">
              <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                <FileText size={24} className="text-indigo-400" />
              </div>
              <h3 className="text-2xl font-bold leading-tight">
                {t('export.title')}
              </h3>
              <p className="text-sm text-slate-400 font-medium leading-relaxed">
                {t('export.description', { year: '2025' })}
              </p>
            </div>
            <div className="flex items-center justify-between pt-8 border-t border-white/10 mt-8">
              <span className="text-sm font-bold text-indigo-400 uppercase tracking-widest">
                {t('export.action')}
              </span>
              <ChevronRight
                size={20}
                className="group-hover:translate-x-2 transition-transform"
              />
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-10 text-[10px] font-bold text-slate-400 uppercase tracking-widest italic border-t border-slate-200">
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} className="text-emerald-500" />
            <span>{t('footer.security')}</span>
          </div>
          <span>{t('footer.support')}</span>
        </div>
      </div>
    </div>
  );
}
