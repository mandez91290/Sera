'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import {
  FileText,
  Plus,
  Trash2,
  ChevronRight,
  Loader2,
  Calendar,
  Building2,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';

type Report = {
  id: string;
  reportingYear: number;
  status: string;
  completionPct: number;
  createdAt: string;
  company: {
    id: string;
    name: string;
  };
  disclosures: Array<{
    id: string;
    vsmeCode: string;
    status: string;
  }>;
};

type Company = {
  id: string;
  name: string;
};

export default function ReportsPage() {
  const t = useTranslations('Dashboard');
  const tReport = useTranslations('Report');

  const [reports, setReports] = useState<Report[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showNewReportForm, setShowNewReportForm] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [reportsRes, companiesRes] = await Promise.all([
        fetch('/api/reports'),
        fetch('/api/company'),
      ]);

      if (!reportsRes.ok || !companiesRes.ok) throw new Error('Failed to fetch');

      const [reportsData, companiesData] = await Promise.all([
        reportsRes.json(),
        companiesRes.json(),
      ]);

      setReports(reportsData.reports);
      setCompanies(companiesData.companies);

      if (companiesData.companies.length > 0) {
        setSelectedCompany(companiesData.companies[0].id);
      }
    } catch {
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateReport() {
    if (!selectedCompany) {
      setError('Veuillez sélectionner une entreprise');
      return;
    }

    setCreating(true);
    setError(null);

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyId: selectedCompany,
          reportingYear: selectedYear,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create');
      }

      await fetchData();
      setShowNewReportForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la création');
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteReport(id: string) {
    if (!confirm('Supprimer ce rapport et toutes ses données ?')) return;

    try {
      const res = await fetch(`/api/reports/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchData();
    } catch {
      setError('Erreur lors de la suppression');
    }
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case 'COMPLETED':
      case 'EXPORTED':
        return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'IN_PROGRESS':
      case 'REVIEW':
        return <Clock className="w-5 h-5 text-amber-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-slate-400" />;
    }
  }

  function getStatusLabel(status: string) {
    switch (status) {
      case 'DRAFT':
        return 'Brouillon';
      case 'IN_PROGRESS':
        return 'En cours';
      case 'REVIEW':
        return 'En révision';
      case 'COMPLETED':
        return 'Terminé';
      case 'EXPORTED':
        return 'Exporté';
      default:
        return status;
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('reports.title')}</h1>
          <p className="text-slate-500 mt-1">
            Gérez vos rapports VSME et suivez leur progression
          </p>
        </div>
        {companies.length > 0 && !showNewReportForm && (
          <Button
            onClick={() => setShowNewReportForm(true)}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t('newReport')}
          </Button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      {/* New Report Form */}
      {showNewReportForm && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">
            Créer un nouveau rapport VSME
          </h3>

          {companies.length === 0 ? (
            <div className="text-center py-6">
              <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600 mb-4">
                Vous devez d&apos;abord créer une entreprise.
              </p>
              <Link href="/dashboard/company">
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  Créer mon entreprise
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Entreprise
                  </label>
                  <select
                    value={selectedCompany}
                    onChange={(e) => setSelectedCompany(e.target.value)}
                    className="w-full h-10 rounded-md border border-slate-200 px-3"
                  >
                    {companies.map((company) => (
                      <option key={company.id} value={company.id}>
                        {company.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Année de reporting
                  </label>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                    className="w-full h-10 rounded-md border border-slate-200 px-3"
                  >
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4">
                <Button
                  onClick={handleCreateReport}
                  disabled={creating}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {creating ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4 mr-2" />
                  )}
                  Créer le rapport
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowNewReportForm(false)}
                >
                  Annuler
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Reports List */}
      {reports.length === 0 && !showNewReportForm ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            {t('reports.empty')}
          </h3>
          <p className="text-slate-500 mb-6">
            Commencez par créer votre premier rapport VSME.
          </p>
          <Button
            onClick={() => setShowNewReportForm(true)}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t('reports.create')}
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => {
            const completedDisclosures = report.disclosures.filter(
              (d) => d.status === 'COMPLETED' || d.status === 'SKIPPED'
            ).length;

            return (
              <div
                key={report.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                      <FileText className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">
                        Rapport VSME {report.reportingYear}
                      </h3>
                      <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-4 h-4" />
                          {report.company.name}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(report.createdAt).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(report.status)}
                        <span className="font-medium text-slate-900">
                          {getStatusLabel(report.status)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">
                        {completedDisclosures}/{report.disclosures.length} sections
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link href={`/dashboard/reports/${report.id}`}>
                        <Button className="bg-emerald-600 hover:bg-emerald-700">
                          {report.status === 'DRAFT' ? 'Commencer' : 'Continuer'}
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="icon"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleDeleteReport(report.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-slate-500">Progression</span>
                    <span className="font-medium text-slate-900">
                      {report.completionPct}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: `${report.completionPct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
