'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import {
  Plus,
  Building2,
  FileText,
  Leaf,
  ChevronRight,
  CheckCircle2,
  Circle,
  HelpCircle,
  Download,
  Table,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export default function DashboardPage() {
  const t = useTranslations('Dashboard');

  // Mock data - will be replaced with real data from the database
  const userName = 'Marie';
  const hasCompany = true;
  const hasReport = true;
  const completedSections = 4;
  const totalSections = 11;
  const progressPercent = Math.round((completedSections / totalSections) * 100);

  // Mock emissions data
  const scope1 = 12.5;
  const scope2 = 8.3;
  const totalEmissions = scope1 + scope2;

  // Mock company data
  const companyName = 'Entreprise Exemple SARL';
  const employeeCount = 35;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge className="bg-emerald-100 text-emerald-700 border-none">
            {t('badge')}
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {t('greeting', { name: userName })}
          </h1>
          <p className="text-slate-500">{t('subtitle')}</p>
        </div>

        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <Plus size={18} className="mr-2" />
          {t('newReport')}
        </Button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Reports Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Current Report Progress */}
          {hasReport ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <FileText size={20} className="text-emerald-600" />
                    {t('reports.title')}
                  </CardTitle>
                  <Badge variant="outline">2025</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-700">
                      {t('progress.completed', { count: completedSections })}
                    </span>
                    <span className="text-slate-500">
                      {t('progress.total', { total: totalSections })}
                    </span>
                  </div>
                  <Progress value={progressPercent} className="h-2" />
                </div>

                {/* Section Status */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[
                    { code: 'B1', completed: true },
                    { code: 'B2', completed: true },
                    { code: 'B3', completed: true },
                    { code: 'B4', completed: true },
                    { code: 'B5', completed: false },
                    { code: 'B6', completed: false },
                    { code: 'B7', completed: false },
                    { code: 'B8', completed: false },
                    { code: 'B9', completed: false },
                    { code: 'B10', completed: false },
                    { code: 'B11', completed: false },
                  ].map((section) => (
                    <div
                      key={section.code}
                      className={`flex items-center gap-2 p-3 rounded-lg border ${
                        section.completed
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      {section.completed ? (
                        <CheckCircle2 size={16} className="text-emerald-600" />
                      ) : (
                        <Circle size={16} className="text-slate-400" />
                      )}
                      <span
                        className={`text-sm font-medium ${
                          section.completed ? 'text-emerald-700' : 'text-slate-600'
                        }`}
                      >
                        {section.code}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <Link href="/dashboard/reports/current/questionnaire" className="flex-1">
                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700">
                      {t('quickActions.continueReport')}
                      <ChevronRight size={18} className="ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText size={48} className="mx-auto text-slate-300 mb-4" />
                <p className="text-slate-500 mb-4">{t('reports.empty')}</p>
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  {t('reports.create')}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="hover:border-emerald-200 transition-colors cursor-pointer">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <Download size={24} className="text-emerald-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{t('quickActions.downloadPdf')}</p>
                  <p className="text-sm text-slate-500">PDF</p>
                </div>
              </CardContent>
            </Card>
            <Card className="hover:border-emerald-200 transition-colors cursor-pointer">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <Table size={24} className="text-emerald-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{t('quickActions.exportExcel')}</p>
                  <p className="text-sm text-slate-500">Excel</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Company Info */}
          {hasCompany && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Building2 size={18} className="text-emerald-600" />
                  {t('company.title')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="font-semibold text-slate-900">{companyName}</p>
                  <p className="text-sm text-slate-500">{employeeCount} salariés</p>
                </div>
                <div className="flex gap-2">
                  <Link href="/dashboard/company" className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      {t('company.edit')}
                    </Button>
                  </Link>
                  <Link href="/dashboard/company/sites">
                    <Button variant="outline" size="sm">
                      {t('company.sites')}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Emissions Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Leaf size={18} className="text-emerald-600" />
                {t('emissions.title')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-4">
                <p className="text-4xl font-bold text-slate-900">
                  {totalEmissions.toFixed(1)}
                </p>
                <p className="text-sm text-slate-500">{t('emissions.unit')}</p>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">{t('emissions.scope1')}</span>
                  <span className="font-semibold text-slate-900">{scope1.toFixed(1)} tCO2e</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">{t('emissions.scope2')}</span>
                  <span className="font-semibold text-slate-900">{scope2.toFixed(1)} tCO2e</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Help Section */}
          <Card className="bg-slate-50 border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <HelpCircle size={18} className="text-slate-600" />
                {t('help.title')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <a
                href="#"
                className="block text-sm text-emerald-600 hover:text-emerald-700"
              >
                {t('help.guide')}
              </a>
              <a
                href="#"
                className="block text-sm text-emerald-600 hover:text-emerald-700"
              >
                {t('help.faq')}
              </a>
              <Link
                href="/contact"
                className="block text-sm text-emerald-600 hover:text-emerald-700"
              >
                {t('help.contact')}
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
