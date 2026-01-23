'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Building2,
  MapPin,
  Users,
  Euro,
  Globe,
  Plus,
  Trash2,
  Pencil,
  Save,
  X,
  Loader2,
} from 'lucide-react';

type Company = {
  id: string;
  name: string;
  siret: string | null;
  siren: string | null;
  legalForm: string | null;
  naf: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
  country: string;
  website: string | null;
  employeeCount: number | null;
  revenueEuros: number | null;
  fiscalYearEnd: number;
  sites: Site[];
};

type Site = {
  id: string;
  name: string;
  address: string | null;
  city: string | null;
  postalCode: string | null;
  country: string;
  surfaceM2: number | null;
  siteType: string | null;
};

const LEGAL_FORMS = [
  'SAS',
  'SARL',
  'SA',
  'EURL',
  'SNC',
  'AUTO_ENTREPRENEUR',
  'ASSOCIATION',
  'OTHER',
] as const;

const SITE_TYPES = [
  'OFFICE',
  'FACTORY',
  'WAREHOUSE',
  'STORE',
  'MIXED',
  'OTHER',
] as const;

export default function CompanyPage() {
  const t = useTranslations('Company');
  const tCommon = useTranslations('Common');

  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [showNewCompanyForm, setShowNewCompanyForm] = useState(false);
  const [showNewSiteForm, setShowNewSiteForm] = useState<string | null>(null);

  useEffect(() => {
    fetchCompanies();
  }, []);

  async function fetchCompanies() {
    try {
      const res = await fetch('/api/company');
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setCompanies(data.companies);
    } catch {
      setError('Erreur lors du chargement des entreprises');
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveCompany(formData: FormData) {
    setSaving(true);
    setError(null);

    const data = {
      name: formData.get('name') as string,
      siret: (formData.get('siret') as string) || null,
      siren: (formData.get('siren') as string) || null,
      legalForm: (formData.get('legalForm') as string) || null,
      naf: (formData.get('naf') as string) || null,
      address: (formData.get('address') as string) || null,
      city: (formData.get('city') as string) || null,
      postalCode: (formData.get('postalCode') as string) || null,
      country: (formData.get('country') as string) || 'FR',
      website: (formData.get('website') as string) || null,
      employeeCount: formData.get('employeeCount')
        ? parseInt(formData.get('employeeCount') as string)
        : null,
      revenueEuros: formData.get('revenueEuros')
        ? parseFloat(formData.get('revenueEuros') as string)
        : null,
      fiscalYearEnd: parseInt((formData.get('fiscalYearEnd') as string) || '12'),
    };

    try {
      const url = editingCompany
        ? `/api/company/${editingCompany.id}`
        : '/api/company';
      const method = editingCompany ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to save');
      }

      await fetchCompanies();
      setEditingCompany(null);
      setShowNewCompanyForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteCompany(id: string) {
    if (!confirm('Supprimer cette entreprise et toutes ses données ?')) return;

    try {
      const res = await fetch(`/api/company/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchCompanies();
    } catch {
      setError('Erreur lors de la suppression');
    }
  }

  async function handleSaveSite(companyId: string, formData: FormData) {
    setSaving(true);
    setError(null);

    const data = {
      name: formData.get('siteName') as string,
      address: (formData.get('siteAddress') as string) || null,
      city: (formData.get('siteCity') as string) || null,
      postalCode: (formData.get('sitePostalCode') as string) || null,
      country: (formData.get('siteCountry') as string) || 'FR',
      surfaceM2: formData.get('siteSurface')
        ? parseFloat(formData.get('siteSurface') as string)
        : null,
      siteType: (formData.get('siteType') as string) || null,
    };

    try {
      const res = await fetch(`/api/company/${companyId}/sites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to save');
      }

      await fetchCompanies();
      setShowNewSiteForm(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteSite(siteId: string) {
    if (!confirm('Supprimer ce site ?')) return;

    try {
      const res = await fetch(`/api/sites/${siteId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchCompanies();
    } catch {
      setError('Erreur lors de la suppression');
    }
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('title')}</h1>
          <p className="text-slate-500 mt-1">
            Gérez vos entreprises et leurs sites pour le reporting VSME
          </p>
        </div>
        {companies.length > 0 && !showNewCompanyForm && !editingCompany && (
          <Button
            onClick={() => setShowNewCompanyForm(true)}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Ajouter une entreprise
          </Button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      {/* New Company Form */}
      {(showNewCompanyForm || editingCompany) && (
        <CompanyForm
          company={editingCompany}
          saving={saving}
          onSave={handleSaveCompany}
          onCancel={() => {
            setShowNewCompanyForm(false);
            setEditingCompany(null);
          }}
          t={t}
          tCommon={tCommon}
        />
      )}

      {/* Companies List */}
      {companies.length === 0 && !showNewCompanyForm ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            Aucune entreprise
          </h3>
          <p className="text-slate-500 mb-6">
            Créez votre première entreprise pour commencer votre rapport VSME.
          </p>
          <Button
            onClick={() => setShowNewCompanyForm(true)}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Créer mon entreprise
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {companies.map((company) => (
            <div
              key={company.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
            >
              {/* Company Header */}
              <div className="p-6 border-b border-slate-100">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">
                        {company.name}
                      </h3>
                      <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                        {company.siret && <span>SIRET: {company.siret}</span>}
                        {company.legalForm && (
                          <span>{t(`legalForms.${company.legalForm}`)}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingCompany(company)}
                    >
                      <Pencil className="w-4 h-4 mr-1" />
                      {tCommon('edit')}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => handleDeleteCompany(company.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Company Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-slate-400" />
                    <div>
                      <p className="text-sm text-slate-500">Localisation</p>
                      <p className="font-medium text-slate-900">
                        {company.city || company.country}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-slate-400" />
                    <div>
                      <p className="text-sm text-slate-500">{t('size.employees')}</p>
                      <p className="font-medium text-slate-900">
                        {company.employeeCount ?? '-'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Euro className="w-5 h-5 text-slate-400" />
                    <div>
                      <p className="text-sm text-slate-500">CA</p>
                      <p className="font-medium text-slate-900">
                        {company.revenueEuros
                          ? `${(company.revenueEuros / 1000000).toFixed(1)}M€`
                          : '-'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Globe className="w-5 h-5 text-slate-400" />
                    <div>
                      <p className="text-sm text-slate-500">Sites</p>
                      <p className="font-medium text-slate-900">
                        {company.sites.length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sites Section */}
              <div className="p-6 bg-slate-50">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-slate-900">{t('sites.title')}</h4>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowNewSiteForm(company.id)}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    {t('sites.add')}
                  </Button>
                </div>

                {showNewSiteForm === company.id && (
                  <SiteForm
                    saving={saving}
                    onSave={(formData) => handleSaveSite(company.id, formData)}
                    onCancel={() => setShowNewSiteForm(null)}
                    t={t}
                    tCommon={tCommon}
                  />
                )}

                {company.sites.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4">
                    Aucun site enregistré. Ajoutez vos bureaux, usines ou entrepôts.
                  </p>
                ) : (
                  <div className="grid gap-3">
                    {company.sites.map((site) => (
                      <div
                        key={site.id}
                        className="bg-white rounded-xl p-4 flex items-center justify-between"
                      >
                        <div>
                          <p className="font-medium text-slate-900">{site.name}</p>
                          <div className="flex items-center gap-3 text-sm text-slate-500 mt-1">
                            {site.siteType && (
                              <span>{t(`siteTypes.${site.siteType}`)}</span>
                            )}
                            {site.city && <span>{site.city}</span>}
                            {site.surfaceM2 && <span>{site.surfaceM2} m²</span>}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleDeleteSite(site.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CompanyForm({
  company,
  saving,
  onSave,
  onCancel,
  t,
  tCommon,
}: {
  company: Company | null;
  saving: boolean;
  onSave: (formData: FormData) => void;
  onCancel: () => void;
  t: ReturnType<typeof useTranslations>;
  tCommon: ReturnType<typeof useTranslations>;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(new FormData(e.currentTarget));
      }}
      className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6"
    >
      <h3 className="text-lg font-semibold text-slate-900">
        {company ? 'Modifier l\'entreprise' : 'Nouvelle entreprise'}
      </h3>

      {/* Basic Info */}
      <div className="space-y-4">
        <h4 className="font-medium text-slate-700">{t('basicInfo.title')}</h4>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="name">{t('basicInfo.name')} *</Label>
            <Input
              id="name"
              name="name"
              defaultValue={company?.name}
              required
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="legalForm">{t('basicInfo.legalForm')}</Label>
            <select
              id="legalForm"
              name="legalForm"
              defaultValue={company?.legalForm ?? ''}
              className="mt-1 w-full h-10 rounded-md border border-slate-200 px-3"
            >
              <option value="">Sélectionner...</option>
              {LEGAL_FORMS.map((form) => (
                <option key={form} value={form}>
                  {t(`legalForms.${form}`)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="siret">{t('basicInfo.siret')}</Label>
            <Input
              id="siret"
              name="siret"
              defaultValue={company?.siret ?? ''}
              maxLength={14}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="naf">{t('basicInfo.naf')}</Label>
            <Input
              id="naf"
              name="naf"
              defaultValue={company?.naf ?? ''}
              className="mt-1"
            />
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="space-y-4">
        <h4 className="font-medium text-slate-700">{t('contact.title')}</h4>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <Label htmlFor="address">{t('contact.address')}</Label>
            <Input
              id="address"
              name="address"
              defaultValue={company?.address ?? ''}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="postalCode">{t('contact.postalCode')}</Label>
            <Input
              id="postalCode"
              name="postalCode"
              defaultValue={company?.postalCode ?? ''}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="city">{t('contact.city')}</Label>
            <Input
              id="city"
              name="city"
              defaultValue={company?.city ?? ''}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="country">{t('contact.country')}</Label>
            <Input
              id="country"
              name="country"
              defaultValue={company?.country ?? 'FR'}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="website">{t('contact.website')}</Label>
            <Input
              id="website"
              name="website"
              type="url"
              defaultValue={company?.website ?? ''}
              placeholder="https://"
              className="mt-1"
            />
          </div>
        </div>
      </div>

      {/* Size */}
      <div className="space-y-4">
        <h4 className="font-medium text-slate-700">{t('size.title')}</h4>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="employeeCount">{t('size.employees')}</Label>
            <Input
              id="employeeCount"
              name="employeeCount"
              type="number"
              min="0"
              defaultValue={company?.employeeCount ?? ''}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="revenueEuros">{t('size.revenue')}</Label>
            <Input
              id="revenueEuros"
              name="revenueEuros"
              type="number"
              min="0"
              step="1000"
              defaultValue={company?.revenueEuros ?? ''}
              className="mt-1"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
        <Button
          type="submit"
          disabled={saving}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          {tCommon('save')}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          <X className="w-4 h-4 mr-2" />
          {tCommon('cancel')}
        </Button>
      </div>
    </form>
  );
}

function SiteForm({
  saving,
  onSave,
  onCancel,
  t,
  tCommon,
}: {
  saving: boolean;
  onSave: (formData: FormData) => void;
  onCancel: () => void;
  t: ReturnType<typeof useTranslations>;
  tCommon: ReturnType<typeof useTranslations>;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(new FormData(e.currentTarget));
      }}
      className="bg-white rounded-xl p-4 mb-4 space-y-4"
    >
      <div className="grid md:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="siteName">{t('sites.name')} *</Label>
          <Input id="siteName" name="siteName" required className="mt-1" />
        </div>
        <div>
          <Label htmlFor="siteType">{t('sites.type')}</Label>
          <select
            id="siteType"
            name="siteType"
            className="mt-1 w-full h-10 rounded-md border border-slate-200 px-3"
          >
            <option value="">Sélectionner...</option>
            {SITE_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`siteTypes.${type}`)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="siteSurface">{t('sites.surface')}</Label>
          <Input
            id="siteSurface"
            name="siteSurface"
            type="number"
            min="0"
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="siteCity">{t('contact.city')}</Label>
          <Input id="siteCity" name="siteCity" className="mt-1" />
        </div>
        <div>
          <Label htmlFor="sitePostalCode">{t('contact.postalCode')}</Label>
          <Input id="sitePostalCode" name="sitePostalCode" className="mt-1" />
        </div>
        <div>
          <Label htmlFor="siteCountry">{t('contact.country')}</Label>
          <Input
            id="siteCountry"
            name="siteCountry"
            defaultValue="FR"
            className="mt-1"
          />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Button
          type="submit"
          disabled={saving}
          size="sm"
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          {tCommon('save')}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          {tCommon('cancel')}
        </Button>
      </div>
    </form>
  );
}
