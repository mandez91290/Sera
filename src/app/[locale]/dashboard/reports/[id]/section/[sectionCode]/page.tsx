'use client';

import { useState, useEffect, use } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Save,
  CheckCircle2,
  HelpCircle,
  SkipForward,
} from 'lucide-react';

type Disclosure = {
  id: string;
  vsmeCode: string;
  status: string;
  data: Record<string, unknown> | null;
  notes: string | null;
  report: {
    id: string;
    reportingYear: number;
    company: {
      id: string;
      name: string;
    };
  };
};

const SECTION_ORDER = [
  'B1_BASIS_FOR_PREPARATION',
  'B2_PRACTICES_FOR_TRANSITION',
  'B3_ENERGY_GHG',
  'B4_POLLUTION',
  'B5_BIODIVERSITY',
  'B6_WATER',
  'B7_RESOURCE_USE',
  'B8_WORKFORCE',
  'B9_HEALTH_SAFETY',
  'B10_REMUNERATION',
  'B11_GOVERNANCE',
] as const;

const SECTION_KEYS: Record<string, string> = {
  B1_BASIS_FOR_PREPARATION: 'b1',
  B2_PRACTICES_FOR_TRANSITION: 'b2',
  B3_ENERGY_GHG: 'b3',
  B4_POLLUTION: 'b4',
  B5_BIODIVERSITY: 'b5',
  B6_WATER: 'b6',
  B7_RESOURCE_USE: 'b7',
  B8_WORKFORCE: 'b8',
  B9_HEALTH_SAFETY: 'b9',
  B10_REMUNERATION: 'b10',
  B11_GOVERNANCE: 'b11',
};

export default function SectionPage({
  params,
}: {
  params: Promise<{ id: string; sectionCode: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const t = useTranslations('Questionnaire');

  const [disclosure, setDisclosure] = useState<Disclosure | null>(null);
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const sectionKey = SECTION_KEYS[resolvedParams.sectionCode] || 'b1';
  const currentIndex = SECTION_ORDER.indexOf(
    resolvedParams.sectionCode as (typeof SECTION_ORDER)[number]
  );
  const prevSection = currentIndex > 0 ? SECTION_ORDER[currentIndex - 1] : null;
  const nextSection =
    currentIndex < SECTION_ORDER.length - 1
      ? SECTION_ORDER[currentIndex + 1]
      : null;

  useEffect(() => {
    fetchDisclosure();
  }, [resolvedParams.id, resolvedParams.sectionCode]);

  async function fetchDisclosure() {
    try {
      // First get the report to find the disclosure ID
      const reportRes = await fetch(`/api/reports/${resolvedParams.id}`);
      if (!reportRes.ok) throw new Error('Failed to fetch report');
      const reportData = await reportRes.json();

      const disc = reportData.report.disclosures.find(
        (d: Disclosure) => d.vsmeCode === resolvedParams.sectionCode
      );

      if (!disc) throw new Error('Section not found');

      // Get full disclosure data
      const discRes = await fetch(
        `/api/reports/${resolvedParams.id}/disclosures/${disc.id}`
      );
      if (!discRes.ok) throw new Error('Failed to fetch disclosure');
      const discData = await discRes.json();

      setDisclosure(discData.disclosure);
      setFormData((discData.disclosure.data as Record<string, unknown>) || {});
      setNotes(discData.disclosure.notes || '');
    } catch {
      setError('Erreur lors du chargement de la section');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(status: 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED') {
    if (!disclosure) return;

    setSaving(true);
    setError(null);
    setSaved(false);

    try {
      const res = await fetch(
        `/api/reports/${resolvedParams.id}/disclosures/${disclosure.id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            status,
            data: formData,
            notes: notes || null,
          }),
        }
      );

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to save');
      }

      setSaved(true);

      // If completed, navigate to next section or back to report
      if (status === 'COMPLETED' || status === 'SKIPPED') {
        if (nextSection) {
          router.push(
            `/dashboard/reports/${resolvedParams.id}/section/${nextSection}`
          );
        } else {
          router.push(`/dashboard/reports/${resolvedParams.id}`);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erreur lors de la sauvegarde'
      );
    } finally {
      setSaving(false);
    }
  }

  function updateFormData(key: string, value: unknown) {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (error || !disclosure) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error || 'Section non trouvée'}</p>
        <Link href={`/dashboard/reports/${resolvedParams.id}`}>
          <Button variant="outline" className="mt-4">
            <ChevronLeft className="w-4 h-4 mr-2" />
            Retour au rapport
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <Link
          href={`/dashboard/reports/${resolvedParams.id}`}
          className="text-sm text-slate-500 hover:text-emerald-600 flex items-center gap-1 mb-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Retour au rapport
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">
          {t(`sections.${sectionKey}.title`)}
        </h1>
        <p className="text-slate-500 mt-1">
          {t(`sections.${sectionKey}.description`)}
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      {saved && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          {t('saved')}
        </div>
      )}

      {/* Form Content */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <SectionForm
          sectionCode={resolvedParams.sectionCode}
          formData={formData}
          updateFormData={updateFormData}
          t={t}
        />

        {/* Notes */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <Label htmlFor="notes">Notes additionnelles (optionnel)</Label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setSaved(false);
            }}
            rows={3}
            className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-100 focus:border-emerald-300 outline-none"
            placeholder="Ajoutez des précisions ou commentaires..."
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {prevSection && (
            <Link
              href={`/dashboard/reports/${resolvedParams.id}/section/${prevSection}`}
            >
              <Button variant="outline">
                <ChevronLeft className="w-4 h-4 mr-1" />
                {t('previous')}
              </Button>
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => handleSave('IN_PROGRESS')}
            disabled={saving}
          >
            {saving ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            {t('save')}
          </Button>

          <Button
            variant="outline"
            onClick={() => handleSave('SKIPPED')}
            disabled={saving}
            className="text-slate-500"
          >
            <SkipForward className="w-4 h-4 mr-2" />
            Passer
          </Button>

          <Button
            onClick={() => handleSave('COMPLETED')}
            disabled={saving}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4 mr-2" />
            )}
            {nextSection ? t('next') : t('complete')}
            {nextSection && <ChevronRight className="w-4 h-4 ml-1" />}
          </Button>
        </div>
      </div>
    </div>
  );
}

function SectionForm({
  sectionCode,
  formData,
  updateFormData,
  t,
}: {
  sectionCode: string;
  formData: Record<string, unknown>;
  updateFormData: (key: string, value: unknown) => void;
  t: ReturnType<typeof useTranslations>;
}) {
  // Different form fields based on section
  switch (sectionCode) {
    case 'B1_BASIS_FOR_PREPARATION':
      return <B1Form formData={formData} updateFormData={updateFormData} t={t} />;
    case 'B2_PRACTICES_FOR_TRANSITION':
      return <B2Form formData={formData} updateFormData={updateFormData} t={t} />;
    case 'B3_ENERGY_GHG':
      return <B3Form formData={formData} updateFormData={updateFormData} t={t} />;
    case 'B8_WORKFORCE':
      return <B8Form formData={formData} updateFormData={updateFormData} t={t} />;
    case 'B9_HEALTH_SAFETY':
      return <B9Form formData={formData} updateFormData={updateFormData} t={t} />;
    case 'B10_REMUNERATION':
      return <B10Form formData={formData} updateFormData={updateFormData} t={t} />;
    default:
      return <GenericForm formData={formData} updateFormData={updateFormData} t={t} />;
  }
}

// B1 - Basis for Preparation
function B1Form({
  formData,
  updateFormData,
}: {
  formData: Record<string, unknown>;
  updateFormData: (key: string, value: unknown) => void;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="space-y-6">
      <FormField
        label="Périmètre du rapport"
        help="Décrivez les entités et sites inclus dans ce rapport VSME."
      >
        <textarea
          value={(formData.scope as string) || ''}
          onChange={(e) => updateFormData('scope', e.target.value)}
          rows={3}
          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          placeholder="Ex: Ce rapport couvre l'ensemble des activités de [Nom entreprise] en France, incluant le siège social et l'entrepôt de..."
        />
      </FormField>

      <FormField
        label="Méthodologie de collecte des données"
        help="Comment avez-vous collecté les données pour ce rapport ?"
      >
        <textarea
          value={(formData.methodology as string) || ''}
          onChange={(e) => updateFormData('methodology', e.target.value)}
          rows={3}
          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          placeholder="Ex: Les données énergétiques proviennent des factures fournisseurs. Les données sociales sont extraites du logiciel de paie..."
        />
      </FormField>

      <FormField label="Référentiels utilisés" help="Standards et normes appliqués.">
        <div className="space-y-2">
          {['VSME Basic (EFRAG)', 'GHG Protocol', 'ADEME Base Carbone'].map(
            (ref) => (
              <label key={ref} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={
                    ((formData.standards as string[]) || []).includes(ref)
                  }
                  onChange={(e) => {
                    const current = (formData.standards as string[]) || [];
                    if (e.target.checked) {
                      updateFormData('standards', [...current, ref]);
                    } else {
                      updateFormData(
                        'standards',
                        current.filter((s) => s !== ref)
                      );
                    }
                  }}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-sm text-slate-700">{ref}</span>
              </label>
            )
          )}
        </div>
      </FormField>
    </div>
  );
}

// B2 - Practices for Transition
function B2Form({
  formData,
  updateFormData,
}: {
  formData: Record<string, unknown>;
  updateFormData: (key: string, value: unknown) => void;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="space-y-6">
      <FormField
        label="Stratégie de durabilité"
        help="Décrivez votre stratégie et vos engagements en matière de durabilité."
      >
        <textarea
          value={(formData.strategy as string) || ''}
          onChange={(e) => updateFormData('strategy', e.target.value)}
          rows={4}
          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          placeholder="Ex: Notre entreprise s'engage à réduire son empreinte carbone de 30% d'ici 2030..."
        />
      </FormField>

      <FormField
        label="Objectifs environnementaux"
        help="Quels objectifs chiffrés vous êtes-vous fixés ?"
      >
        <textarea
          value={(formData.environmentalGoals as string) || ''}
          onChange={(e) => updateFormData('environmentalGoals', e.target.value)}
          rows={3}
          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          placeholder="Ex: Réduction de 20% des émissions GES, passage à 50% d'électricité renouvelable..."
        />
      </FormField>

      <FormField
        label="Gouvernance ESG"
        help="Qui est responsable des sujets ESG dans votre organisation ?"
      >
        <textarea
          value={(formData.esgGovernance as string) || ''}
          onChange={(e) => updateFormData('esgGovernance', e.target.value)}
          rows={3}
          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          placeholder="Ex: Le directeur général supervise directement les initiatives RSE, avec un comité dédié qui se réunit trimestriellement..."
        />
      </FormField>
    </div>
  );
}

// B3 - Energy and GHG
function B3Form({
  formData,
  updateFormData,
}: {
  formData: Record<string, unknown>;
  updateFormData: (key: string, value: unknown) => void;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="space-y-6">
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6">
        <p className="text-sm text-emerald-800">
          <strong>Conseil :</strong> Munissez-vous de vos factures d&apos;énergie
          (électricité, gaz, carburant) pour remplir cette section. Les émissions
          seront calculées automatiquement.
        </p>
      </div>

      <FormField
        label="Consommation d'électricité (kWh/an)"
        help="Total annuel consommé sur tous vos sites."
      >
        <Input
          type="number"
          value={(formData.electricityKwh as number) || ''}
          onChange={(e) =>
            updateFormData('electricityKwh', parseFloat(e.target.value) || null)
          }
          placeholder="Ex: 45000"
        />
      </FormField>

      <FormField label="Source d'électricité">
        <select
          value={(formData.electricitySource as string) || 'GRID_FRANCE'}
          onChange={(e) => updateFormData('electricitySource', e.target.value)}
          className="w-full h-10 rounded-md border border-slate-200 px-3"
        >
          <option value="GRID_FRANCE">Réseau français (mix moyen)</option>
          <option value="RENEWABLE_CERTIFIED">
            Électricité verte certifiée (GO)
          </option>
          <option value="SELF_GENERATED_SOLAR">Production solaire propre</option>
          <option value="GRID_EU_AVERAGE">Réseau européen (mix moyen)</option>
        </select>
      </FormField>

      <FormField
        label="Consommation de gaz naturel (kWh/an)"
        help="Total annuel pour le chauffage et process."
      >
        <Input
          type="number"
          value={(formData.naturalGasKwh as number) || ''}
          onChange={(e) =>
            updateFormData('naturalGasKwh', parseFloat(e.target.value) || null)
          }
          placeholder="Ex: 25000"
        />
      </FormField>

      <FormField
        label="Consommation de fioul (litres/an)"
        help="Fioul domestique pour chauffage."
      >
        <Input
          type="number"
          value={(formData.fuelOilLiters as number) || ''}
          onChange={(e) =>
            updateFormData('fuelOilLiters', parseFloat(e.target.value) || null)
          }
          placeholder="Ex: 2000"
        />
      </FormField>

      <FormField
        label="Carburant véhicules de société (litres/an)"
        help="Diesel et essence pour la flotte."
      >
        <Input
          type="number"
          value={(formData.vehicleFuelLiters as number) || ''}
          onChange={(e) =>
            updateFormData(
              'vehicleFuelLiters',
              parseFloat(e.target.value) || null
            )
          }
          placeholder="Ex: 5000"
        />
      </FormField>
    </div>
  );
}

// B8 - Workforce
function B8Form({
  formData,
  updateFormData,
}: {
  formData: Record<string, unknown>;
  updateFormData: (key: string, value: unknown) => void;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="space-y-6">
      <FormField label="Effectif total" help="Nombre total de salariés au 31/12.">
        <Input
          type="number"
          value={(formData.totalEmployees as number) || ''}
          onChange={(e) =>
            updateFormData('totalEmployees', parseInt(e.target.value) || null)
          }
          placeholder="Ex: 45"
        />
      </FormField>

      <div className="grid md:grid-cols-2 gap-4">
        <FormField label="Hommes">
          <Input
            type="number"
            value={(formData.maleEmployees as number) || ''}
            onChange={(e) =>
              updateFormData('maleEmployees', parseInt(e.target.value) || null)
            }
          />
        </FormField>
        <FormField label="Femmes">
          <Input
            type="number"
            value={(formData.femaleEmployees as number) || ''}
            onChange={(e) =>
              updateFormData('femaleEmployees', parseInt(e.target.value) || null)
            }
          />
        </FormField>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <FormField label="CDI">
          <Input
            type="number"
            value={(formData.permanentContracts as number) || ''}
            onChange={(e) =>
              updateFormData(
                'permanentContracts',
                parseInt(e.target.value) || null
              )
            }
          />
        </FormField>
        <FormField label="CDD">
          <Input
            type="number"
            value={(formData.fixedTermContracts as number) || ''}
            onChange={(e) =>
              updateFormData(
                'fixedTermContracts',
                parseInt(e.target.value) || null
              )
            }
          />
        </FormField>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <FormField label="Apprentis / Alternants">
          <Input
            type="number"
            value={(formData.apprentices as number) || ''}
            onChange={(e) =>
              updateFormData('apprentices', parseInt(e.target.value) || null)
            }
          />
        </FormField>
        <FormField label="Stagiaires">
          <Input
            type="number"
            value={(formData.interns as number) || ''}
            onChange={(e) =>
              updateFormData('interns', parseInt(e.target.value) || null)
            }
          />
        </FormField>
      </div>
    </div>
  );
}

// B9 - Health & Safety
function B9Form({
  formData,
  updateFormData,
}: {
  formData: Record<string, unknown>;
  updateFormData: (key: string, value: unknown) => void;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="space-y-6">
      <FormField
        label="Nombre d'accidents du travail"
        help="Accidents avec arrêt sur l'année."
      >
        <Input
          type="number"
          value={(formData.workAccidents as number) || ''}
          onChange={(e) =>
            updateFormData('workAccidents', parseInt(e.target.value) || null)
          }
          placeholder="Ex: 2"
        />
      </FormField>

      <FormField
        label="Accidents mortels"
        help="Décès liés au travail (espérons 0)."
      >
        <Input
          type="number"
          value={(formData.fatalAccidents as number) || ''}
          onChange={(e) =>
            updateFormData('fatalAccidents', parseInt(e.target.value) || null)
          }
          placeholder="0"
        />
      </FormField>

      <FormField
        label="Jours d'arrêt perdus"
        help="Total des jours d'arrêt suite à accidents."
      >
        <Input
          type="number"
          value={(formData.lostTimeDays as number) || ''}
          onChange={(e) =>
            updateFormData('lostTimeDays', parseInt(e.target.value) || null)
          }
          placeholder="Ex: 15"
        />
      </FormField>

      <FormField
        label="Mesures de prévention"
        help="Décrivez vos actions de prévention des risques."
      >
        <textarea
          value={(formData.preventionMeasures as string) || ''}
          onChange={(e) => updateFormData('preventionMeasures', e.target.value)}
          rows={3}
          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          placeholder="Ex: Formation sécurité annuelle, EPI fournis, Document Unique mis à jour..."
        />
      </FormField>
    </div>
  );
}

// B10 - Remuneration
function B10Form({
  formData,
  updateFormData,
}: {
  formData: Record<string, unknown>;
  updateFormData: (key: string, value: unknown) => void;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="space-y-6">
      <FormField
        label="Écart de rémunération H/F (%)"
        help="Différence en % entre salaire moyen hommes et femmes."
      >
        <Input
          type="number"
          step="0.1"
          value={(formData.genderPayGapPct as number) || ''}
          onChange={(e) =>
            updateFormData('genderPayGapPct', parseFloat(e.target.value) || null)
          }
          placeholder="Ex: 5.2"
        />
      </FormField>

      <FormField
        label="Salaire médian (€/an)"
        help="Salaire médian brut annuel."
      >
        <Input
          type="number"
          value={(formData.medianSalaryEuros as number) || ''}
          onChange={(e) =>
            updateFormData(
              'medianSalaryEuros',
              parseFloat(e.target.value) || null
            )
          }
          placeholder="Ex: 35000"
        />
      </FormField>

      <FormField
        label="Ratio dirigeant / salaire médian"
        help="Rémunération du dirigeant divisée par le salaire médian."
      >
        <Input
          type="number"
          step="0.1"
          value={(formData.ceoPayRatio as number) || ''}
          onChange={(e) =>
            updateFormData('ceoPayRatio', parseFloat(e.target.value) || null)
          }
          placeholder="Ex: 3.5"
        />
      </FormField>

      <FormField
        label="Heures de formation (total)"
        help="Nombre total d'heures de formation dispensées."
      >
        <Input
          type="number"
          value={(formData.trainingHours as number) || ''}
          onChange={(e) =>
            updateFormData('trainingHours', parseFloat(e.target.value) || null)
          }
          placeholder="Ex: 500"
        />
      </FormField>
    </div>
  );
}

// Generic form for sections without specific fields
function GenericForm({
  formData,
  updateFormData,
}: {
  formData: Record<string, unknown>;
  updateFormData: (key: string, value: unknown) => void;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="space-y-6">
      <FormField
        label="Description de vos pratiques"
        help="Décrivez vos pratiques et engagements pour cette thématique."
      >
        <textarea
          value={(formData.description as string) || ''}
          onChange={(e) => updateFormData('description', e.target.value)}
          rows={5}
          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          placeholder="Décrivez vos pratiques, politiques et engagements..."
        />
      </FormField>

      <FormField label="Actions mises en place" help="Listez vos actions concrètes.">
        <textarea
          value={(formData.actions as string) || ''}
          onChange={(e) => updateFormData('actions', e.target.value)}
          rows={3}
          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          placeholder="Ex: Mise en place d'un tri sélectif, réduction des emballages..."
        />
      </FormField>

      <FormField label="Indicateurs (si applicable)">
        <textarea
          value={(formData.indicators as string) || ''}
          onChange={(e) => updateFormData('indicators', e.target.value)}
          rows={2}
          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          placeholder="Ex: 85% de déchets recyclés, 0 incident pollution..."
        />
      </FormField>
    </div>
  );
}

function FormField({
  label,
  help,
  children,
}: {
  label: string;
  help?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <Label>{label}</Label>
        {help && (
          <div className="group relative">
            <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
            <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block z-10">
              <div className="bg-slate-900 text-white text-xs rounded-lg py-2 px-3 max-w-xs">
                {help}
              </div>
            </div>
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
