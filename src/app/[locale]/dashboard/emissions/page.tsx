'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import {
  Leaf,
  Loader2,
  Zap,
  Flame,
  Car,
  Building2,
  TrendingDown,
  ArrowRight,
  Info,
} from 'lucide-react';

type Report = {
  id: string;
  reportingYear: number;
  company: {
    id: string;
    name: string;
  };
};

type EmissionsData = {
  scope1: {
    naturalGas: number;
    fuelOil: number;
    vehicleFuel: number;
    propane: number;
    total: number;
  };
  scope2: {
    electricity: number;
    total: number;
  };
  total: number;
  breakdown: Array<{
    source: string;
    scope: 1 | 2;
    consumption: number;
    unit: string;
    factor: number;
    emissions: number;
  }>;
};

type ReportWithEmissions = {
  report: Report;
  emissions: EmissionsData | null;
  message?: string;
};

export default function EmissionsPage() {
  const t = useTranslations('Dashboard');

  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [emissionsData, setEmissionsData] = useState<ReportWithEmissions | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [loadingEmissions, setLoadingEmissions] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    if (selectedReport) {
      fetchEmissions(selectedReport);
    }
  }, [selectedReport]);

  async function fetchReports() {
    try {
      const res = await fetch('/api/reports');
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setReports(data.reports);

      // Auto-select the most recent report
      if (data.reports.length > 0) {
        setSelectedReport(data.reports[0].id);
      }
    } catch {
      setError('Erreur lors du chargement des rapports');
    } finally {
      setLoading(false);
    }
  }

  async function fetchEmissions(reportId: string) {
    setLoadingEmissions(true);
    setError(null);

    try {
      const res = await fetch(`/api/reports/${reportId}/emissions`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setEmissionsData(data);
    } catch {
      setError('Erreur lors du calcul des émissions');
    } finally {
      setLoadingEmissions(false);
    }
  }

  function formatEmissions(tonnes: number): string {
    if (tonnes < 0.01) {
      return `${(tonnes * 1000).toFixed(1)} kg`;
    }
    if (tonnes < 1) {
      return `${tonnes.toFixed(2)} t`;
    }
    return `${tonnes.toFixed(1)} t`;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t('emissions.title')}</h1>
        <p className="text-slate-500 mt-1">
          Visualisez vos émissions de gaz à effet de serre calculées selon les
          facteurs ADEME
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      {reports.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Leaf className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            Aucun rapport disponible
          </h3>
          <p className="text-slate-500 mb-6">
            Créez un rapport VSME et complétez la section B3 (Énergie) pour voir
            vos émissions.
          </p>
          <Link href="/dashboard/reports">
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              Créer un rapport
            </Button>
          </Link>
        </div>
      ) : (
        <>
          {/* Report Selector */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Sélectionner un rapport
            </label>
            <select
              value={selectedReport || ''}
              onChange={(e) => setSelectedReport(e.target.value)}
              className="w-full md:w-auto h-10 rounded-md border border-slate-200 px-3 pr-8"
            >
              {reports.map((report) => (
                <option key={report.id} value={report.id}>
                  {report.company.name} - {report.reportingYear}
                </option>
              ))}
            </select>
          </div>

          {loadingEmissions ? (
            <div className="flex items-center justify-center h-48">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
            </div>
          ) : emissionsData?.emissions ? (
            <>
              {/* Summary Cards */}
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-emerald-100 text-sm font-medium">
                        Total émissions
                      </p>
                      <p className="text-4xl font-bold mt-2">
                        {formatEmissions(emissionsData.emissions.total)}
                      </p>
                      <p className="text-emerald-100 text-sm mt-1">CO2 équivalent</p>
                    </div>
                    <Leaf className="w-12 h-12 text-emerald-300" />
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-500 text-sm font-medium">
                        Scope 1 (direct)
                      </p>
                      <p className="text-3xl font-bold text-slate-900 mt-2">
                        {formatEmissions(emissionsData.emissions.scope1.total)}
                      </p>
                      <p className="text-slate-500 text-sm mt-1">CO2e</p>
                    </div>
                    <Flame className="w-10 h-10 text-orange-500" />
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-500 text-sm font-medium">
                        Scope 2 (indirect)
                      </p>
                      <p className="text-3xl font-bold text-slate-900 mt-2">
                        {formatEmissions(emissionsData.emissions.scope2.total)}
                      </p>
                      <p className="text-slate-500 text-sm mt-1">CO2e</p>
                    </div>
                    <Zap className="w-10 h-10 text-yellow-500" />
                  </div>
                </div>
              </div>

              {/* Breakdown */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-6">
                  Détail des émissions par source
                </h3>

                <div className="space-y-4">
                  {emissionsData.emissions.breakdown.map((item, index) => {
                    const percentage =
                      emissionsData.emissions!.total > 0
                        ? (item.emissions / emissionsData.emissions!.total) * 100
                        : 0;

                    return (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {getSourceIcon(item.source)}
                            <div>
                              <p className="font-medium text-slate-900">
                                {item.source}
                              </p>
                              <p className="text-sm text-slate-500">
                                {item.consumption.toLocaleString('fr-FR')} {item.unit}{' '}
                                × {item.factor} kg/unité
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-slate-900">
                              {formatEmissions(item.emissions)} CO2e
                            </p>
                            <p className="text-sm text-slate-500">
                              {percentage.toFixed(1)}%
                            </p>
                          </div>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              item.scope === 1 ? 'bg-orange-500' : 'bg-yellow-500'
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tips */}
              <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-6">
                <div className="flex items-start gap-4">
                  <TrendingDown className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-emerald-900 mb-2">
                      Pistes de réduction
                    </h4>
                    <ul className="space-y-2 text-sm text-emerald-800">
                      <li>
                        • Passez à un contrat d&apos;électricité verte certifiée
                        pour réduire votre Scope 2
                      </li>
                      <li>
                        • Optimisez l&apos;isolation de vos locaux pour réduire la
                        consommation de chauffage
                      </li>
                      <li>
                        • Envisagez l&apos;électrification de votre flotte de
                        véhicules
                      </li>
                      <li>
                        • Installez des panneaux solaires pour produire votre
                        propre électricité
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* ADEME Info */}
              <div className="bg-slate-50 rounded-2xl p-6">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-slate-600">
                    <p>
                      Ces calculs utilisent les facteurs d&apos;émission officiels de
                      la{' '}
                      <strong>Base Carbone® de l&apos;ADEME</strong> (Agence de la
                      transition écologique). Les facteurs sont régulièrement mis à
                      jour pour refléter l&apos;évolution du mix énergétique français.
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <Leaf className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                Aucune donnée énergétique
              </h3>
              <p className="text-slate-500 mb-6">
                {emissionsData?.message ||
                  'Complétez la section B3 (Énergie et GES) de votre rapport pour calculer vos émissions.'}
              </p>
              {selectedReport && (
                <Link
                  href={`/dashboard/reports/${selectedReport}/section/B3_ENERGY_GHG`}
                >
                  <Button className="bg-emerald-600 hover:bg-emerald-700">
                    Compléter la section B3
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function getSourceIcon(source: string) {
  switch (source) {
    case 'Électricité':
      return <Zap className="w-5 h-5 text-yellow-500" />;
    case 'Gaz naturel':
      return <Flame className="w-5 h-5 text-orange-500" />;
    case 'Carburant véhicules':
      return <Car className="w-5 h-5 text-blue-500" />;
    default:
      return <Building2 className="w-5 h-5 text-slate-400" />;
  }
}
