'use client';

import { useState, useEffect, use } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import {
  FileText,
  ChevronLeft,
  Loader2,
  CheckCircle2,
  Circle,
  Clock,
  Ban,
  Download,
  ArrowRight,
} from 'lucide-react';

type Disclosure = {
  id: string;
  vsmeCode: string;
  status: string;
  data: Record<string, unknown> | null;
  notes: string | null;
};

type Report = {
  id: string;
  reportingYear: number;
  status: string;
  completionPct: number;
  company: {
    id: string;
    name: string;
    siret: string | null;
    employeeCount: number | null;
    sites: Array<{ id: string; name: string }>;
  };
  disclosures: Disclosure[];
};

const VSME_SECTIONS = [
  { code: 'B1_BASIS_FOR_PREPARATION', key: 'b1', icon: '📋' },
  { code: 'B2_PRACTICES_FOR_TRANSITION', key: 'b2', icon: '🎯' },
  { code: 'B3_ENERGY_GHG', key: 'b3', icon: '⚡' },
  { code: 'B4_POLLUTION', key: 'b4', icon: '🏭' },
  { code: 'B5_BIODIVERSITY', key: 'b5', icon: '🌿' },
  { code: 'B6_WATER', key: 'b6', icon: '💧' },
  { code: 'B7_RESOURCE_USE', key: 'b7', icon: '♻️' },
  { code: 'B8_WORKFORCE', key: 'b8', icon: '👥' },
  { code: 'B9_HEALTH_SAFETY', key: 'b9', icon: '🛡️' },
  { code: 'B10_REMUNERATION', key: 'b10', icon: '💰' },
  { code: 'B11_GOVERNANCE', key: 'b11', icon: '🏛️' },
] as const;

export default function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const t = useTranslations('Questionnaire');

  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReport();
  }, [resolvedParams.id]);

  async function fetchReport() {
    try {
      const res = await fetch(`/api/reports/${resolvedParams.id}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setReport(data.report);
    } catch {
      setError('Erreur lors du chargement du rapport');
    } finally {
      setLoading(false);
    }
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'IN_PROGRESS':
        return <Clock className="w-5 h-5 text-amber-500" />;
      case 'SKIPPED':
        return <Ban className="w-5 h-5 text-slate-400" />;
      default:
        return <Circle className="w-5 h-5 text-slate-300" />;
    }
  }

  function getStatusClass(status: string) {
    switch (status) {
      case 'COMPLETED':
        return 'border-emerald-200 bg-emerald-50';
      case 'IN_PROGRESS':
        return 'border-amber-200 bg-amber-50';
      case 'SKIPPED':
        return 'border-slate-200 bg-slate-50';
      default:
        return 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/50';
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error || 'Rapport non trouvé'}</p>
        <Link href="/dashboard/reports">
          <Button variant="outline" className="mt-4">
            <ChevronLeft className="w-4 h-4 mr-2" />
            Retour aux rapports
          </Button>
        </Link>
      </div>
    );
  }

  const completedCount = report.disclosures.filter(
    (d) => d.status === 'COMPLETED' || d.status === 'SKIPPED'
  ).length;

  // Find the first incomplete section
  const nextSection = report.disclosures.find(
    (d) => d.status === 'NOT_STARTED' || d.status === 'IN_PROGRESS'
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link
            href="/dashboard/reports"
            className="text-sm text-slate-500 hover:text-emerald-600 flex items-center gap-1 mb-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Retour aux rapports
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">
            Rapport VSME {report.reportingYear}
          </h1>
          <p className="text-slate-500 mt-1">{report.company.name}</p>
        </div>

        <div className="flex items-center gap-3">
          {report.completionPct === 100 && (
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              <Download className="w-4 h-4 mr-2" />
              Générer le PDF
            </Button>
          )}
        </div>
      </div>

      {/* Progress Overview */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{t('progress')}</h2>
            <p className="text-slate-500 text-sm mt-1">
              {completedCount} / {report.disclosures.length} sections complétées
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-emerald-600">
              {report.completionPct}%
            </p>
          </div>
        </div>

        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${report.completionPct}%` }}
          />
        </div>

        {nextSection && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <Link
              href={`/dashboard/reports/${report.id}/section/${nextSection.vsmeCode}`}
            >
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                {nextSection.status === 'IN_PROGRESS'
                  ? 'Continuer'
                  : 'Commencer la prochaine section'}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Sections Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Sections du questionnaire
        </h2>

        <div className="grid gap-3">
          {VSME_SECTIONS.map((section) => {
            const disclosure = report.disclosures.find(
              (d) => d.vsmeCode === section.code
            );
            if (!disclosure) return null;

            return (
              <Link
                key={section.code}
                href={`/dashboard/reports/${report.id}/section/${section.code}`}
              >
                <div
                  className={`rounded-xl border p-4 transition-all cursor-pointer ${getStatusClass(
                    disclosure.status
                  )}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className="text-2xl">{section.icon}</span>
                      <div>
                        <h3 className="font-semibold text-slate-900">
                          {t(`sections.${section.key}.title`)}
                        </h3>
                        <p className="text-sm text-slate-500 mt-0.5">
                          {t(`sections.${section.key}.description`)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {getStatusIcon(disclosure.status)}
                      <ChevronLeft className="w-5 h-5 text-slate-400 rotate-180" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Company Info Summary */}
      <div className="bg-slate-50 rounded-2xl p-6">
        <h3 className="font-semibold text-slate-900 mb-4">
          Informations de l&apos;entreprise
        </h3>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-slate-500">Entreprise</p>
            <p className="font-medium text-slate-900">{report.company.name}</p>
          </div>
          <div>
            <p className="text-slate-500">SIRET</p>
            <p className="font-medium text-slate-900">
              {report.company.siret || 'Non renseigné'}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Effectif</p>
            <p className="font-medium text-slate-900">
              {report.company.employeeCount
                ? `${report.company.employeeCount} salariés`
                : 'Non renseigné'}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Sites</p>
            <p className="font-medium text-slate-900">
              {report.company.sites.length} site(s)
            </p>
          </div>
          <div>
            <p className="text-slate-500">Année de reporting</p>
            <p className="font-medium text-slate-900">{report.reportingYear}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
