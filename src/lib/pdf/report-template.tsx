import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from '@react-pdf/renderer';
import { calculateEmissions, type ElectricitySource } from '@/lib/emissions';

// PDF Styles
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 30,
    borderBottomWidth: 2,
    borderBottomColor: '#10b981',
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: 12,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  label: {
    width: '40%',
    color: '#64748b',
  },
  value: {
    width: '60%',
    fontWeight: 'bold',
    color: '#0f172a',
  },
  paragraph: {
    marginBottom: 8,
    lineHeight: 1.5,
    color: '#334155',
  },
  table: {
    marginTop: 12,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    padding: 8,
    fontWeight: 'bold',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    padding: 8,
  },
  tableCell: {
    flex: 1,
  },
  summary: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f0fdf4',
    borderRadius: 4,
  },
  summaryTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#166534',
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 8,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 10,
  },
  watermark: {
    position: 'absolute',
    top: '40%',
    left: '20%',
    fontSize: 48,
    color: '#e2e8f0',
    transform: 'rotate(-30deg)',
    opacity: 0.5,
  },
});

type Disclosure = {
  vsmeCode: string;
  status: string;
  data: Record<string, unknown> | null;
  notes: string | null;
};

type ReportData = {
  id: string;
  reportingYear: number;
  company: {
    name: string;
    siret: string | null;
    address: string | null;
    city: string | null;
    postalCode: string | null;
    employeeCount: number | null;
    revenueEuros: number | null;
  };
  disclosures: Disclosure[];
  generatedAt: Date;
  isPaid: boolean;
};

export function VSMEReportPDF({ data }: { data: ReportData }) {
  // Get disclosure data by code
  const getDisclosure = (code: string): Disclosure | undefined => {
    return data.disclosures.find((d) => d.vsmeCode === code);
  };

  // Calculate emissions from B3 data
  const b3Data = getDisclosure('B3_ENERGY_GHG')?.data || {};
  const emissions = calculateEmissions({
    electricityKwh: b3Data.electricityKwh as number | undefined,
    electricitySource: b3Data.electricitySource as ElectricitySource | undefined,
    naturalGasKwh: b3Data.naturalGasKwh as number | undefined,
    fuelOilLiters: b3Data.fuelOilLiters as number | undefined,
    vehicleFuelLiters: b3Data.vehicleFuelLiters as number | undefined,
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Watermark for free version */}
        {!data.isPaid && (
          <Text style={styles.watermark}>APERÇU</Text>
        )}

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Rapport VSME {data.reportingYear}</Text>
          <Text style={styles.subtitle}>{data.company.name}</Text>
        </View>

        {/* Company Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations de l&apos;entreprise</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Raison sociale</Text>
            <Text style={styles.value}>{data.company.name}</Text>
          </View>
          {data.company.siret && (
            <View style={styles.row}>
              <Text style={styles.label}>SIRET</Text>
              <Text style={styles.value}>{data.company.siret}</Text>
            </View>
          )}
          {data.company.address && (
            <View style={styles.row}>
              <Text style={styles.label}>Adresse</Text>
              <Text style={styles.value}>
                {data.company.address}, {data.company.postalCode} {data.company.city}
              </Text>
            </View>
          )}
          {data.company.employeeCount && (
            <View style={styles.row}>
              <Text style={styles.label}>Effectif</Text>
              <Text style={styles.value}>{data.company.employeeCount} salariés</Text>
            </View>
          )}
          <View style={styles.row}>
            <Text style={styles.label}>Année de reporting</Text>
            <Text style={styles.value}>{data.reportingYear}</Text>
          </View>
        </View>

        {/* B1 - Basis for Preparation */}
        {renderTextSection(
          'B1 - Bases de préparation',
          getDisclosure('B1_BASIS_FOR_PREPARATION')
        )}

        {/* B2 - Practices for Transition */}
        {renderTextSection(
          'B2 - Pratiques pour la transition',
          getDisclosure('B2_PRACTICES_FOR_TRANSITION')
        )}

        {/* Footer */}
        <Text style={styles.footer}>
          Rapport généré par VSME-Easy le{' '}
          {new Date(data.generatedAt).toLocaleDateString('fr-FR')} | Conforme VSME Basic
          Module (EFRAG)
        </Text>
      </Page>

      {/* Page 2 - Environment */}
      <Page size="A4" style={styles.page}>
        {!data.isPaid && <Text style={styles.watermark}>APERÇU</Text>}

        <Text style={styles.sectionTitle}>Données Environnementales</Text>

        {/* B3 - Energy and Emissions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>B3 - Énergie et émissions GES</Text>

          {/* Energy consumption table */}
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableCell, { flex: 2 }]}>Source d&apos;énergie</Text>
              <Text style={styles.tableCell}>Consommation</Text>
              <Text style={styles.tableCell}>Émissions (tCO2e)</Text>
            </View>

            {emissions.breakdown.map((item, index) => (
              <View key={index} style={styles.tableRow}>
                <Text style={[styles.tableCell, { flex: 2 }]}>{item.source}</Text>
                <Text style={styles.tableCell}>
                  {item.consumption.toLocaleString('fr-FR')} {item.unit}
                </Text>
                <Text style={styles.tableCell}>{item.emissions.toFixed(2)}</Text>
              </View>
            ))}
          </View>

          {/* Emissions Summary */}
          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>Bilan des émissions GES</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.label}>Scope 1 (émissions directes)</Text>
              <Text style={styles.value}>{emissions.scope1.total.toFixed(2)} tCO2e</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.label}>Scope 2 (électricité)</Text>
              <Text style={styles.value}>{emissions.scope2.total.toFixed(2)} tCO2e</Text>
            </View>
            <View style={[styles.summaryRow, { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#86efac' }]}>
              <Text style={[styles.label, { fontWeight: 'bold' }]}>TOTAL</Text>
              <Text style={[styles.value, { fontSize: 14 }]}>{emissions.total.toFixed(2)} tCO2e</Text>
            </View>
          </View>
        </View>

        {/* B4-B7 */}
        {renderTextSection('B4 - Pollution', getDisclosure('B4_POLLUTION'))}
        {renderTextSection('B5 - Biodiversité', getDisclosure('B5_BIODIVERSITY'))}
        {renderTextSection('B6 - Eau', getDisclosure('B6_WATER'))}
        {renderTextSection('B7 - Économie circulaire', getDisclosure('B7_RESOURCE_USE'))}

        <Text style={styles.footer}>
          Page 2/3 | VSME-Easy | vsme-easy.fr
        </Text>
      </Page>

      {/* Page 3 - Social & Governance */}
      <Page size="A4" style={styles.page}>
        {!data.isPaid && <Text style={styles.watermark}>APERÇU</Text>}

        <Text style={styles.sectionTitle}>Données Sociales et Gouvernance</Text>

        {/* B8 - Workforce */}
        {renderWorkforceSection(getDisclosure('B8_WORKFORCE'))}

        {/* B9 - Health & Safety */}
        {renderHealthSafetySection(getDisclosure('B9_HEALTH_SAFETY'))}

        {/* B10 - Remuneration */}
        {renderRemunerationSection(getDisclosure('B10_REMUNERATION'))}

        {/* B11 - Governance */}
        {renderTextSection('B11 - Gouvernance', getDisclosure('B11_GOVERNANCE'))}

        <Text style={styles.footer}>
          Page 3/3 | Rapport conforme VSME Basic Module (EFRAG 2025) | Facteurs d&apos;émission ADEME Base Carbone®
        </Text>
      </Page>
    </Document>
  );
}

function renderTextSection(title: string, disclosure?: Disclosure) {
  if (!disclosure || disclosure.status === 'NOT_STARTED') {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={[styles.paragraph, { color: '#94a3b8', fontStyle: 'italic' }]}>
          Section non complétée
        </Text>
      </View>
    );
  }

  const data = disclosure.data || {};

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {data.scope && (
        <Text style={styles.paragraph}>{String(data.scope)}</Text>
      )}
      {data.methodology && (
        <Text style={styles.paragraph}>{String(data.methodology)}</Text>
      )}
      {data.strategy && (
        <Text style={styles.paragraph}>{String(data.strategy)}</Text>
      )}
      {data.environmentalGoals && (
        <Text style={styles.paragraph}>{String(data.environmentalGoals)}</Text>
      )}
      {data.description && (
        <Text style={styles.paragraph}>{String(data.description)}</Text>
      )}
      {data.actions && (
        <Text style={styles.paragraph}>{String(data.actions)}</Text>
      )}
      {disclosure.notes && (
        <Text style={[styles.paragraph, { fontStyle: 'italic' }]}>
          Note: {disclosure.notes}
        </Text>
      )}
    </View>
  );
}

function renderWorkforceSection(disclosure?: Disclosure) {
  if (!disclosure || disclosure.status === 'NOT_STARTED') {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>B8 - Effectifs</Text>
        <Text style={[styles.paragraph, { color: '#94a3b8', fontStyle: 'italic' }]}>
          Section non complétée
        </Text>
      </View>
    );
  }

  const data = disclosure.data || {};

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>B8 - Effectifs</Text>
      <View style={styles.row}>
        <Text style={styles.label}>Effectif total</Text>
        <Text style={styles.value}>{data.totalEmployees || '-'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Répartition H/F</Text>
        <Text style={styles.value}>
          {data.maleEmployees || '-'} hommes / {data.femaleEmployees || '-'} femmes
        </Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>CDI / CDD</Text>
        <Text style={styles.value}>
          {data.permanentContracts || '-'} CDI / {data.fixedTermContracts || '-'} CDD
        </Text>
      </View>
    </View>
  );
}

function renderHealthSafetySection(disclosure?: Disclosure) {
  if (!disclosure || disclosure.status === 'NOT_STARTED') {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>B9 - Santé et sécurité</Text>
        <Text style={[styles.paragraph, { color: '#94a3b8', fontStyle: 'italic' }]}>
          Section non complétée
        </Text>
      </View>
    );
  }

  const data = disclosure.data || {};

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>B9 - Santé et sécurité</Text>
      <View style={styles.row}>
        <Text style={styles.label}>Accidents du travail</Text>
        <Text style={styles.value}>{data.workAccidents ?? '-'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Accidents mortels</Text>
        <Text style={styles.value}>{data.fatalAccidents ?? '0'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Jours d&apos;arrêt</Text>
        <Text style={styles.value}>{data.lostTimeDays || '-'}</Text>
      </View>
      {data.preventionMeasures && (
        <Text style={styles.paragraph}>{String(data.preventionMeasures)}</Text>
      )}
    </View>
  );
}

function renderRemunerationSection(disclosure?: Disclosure) {
  if (!disclosure || disclosure.status === 'NOT_STARTED') {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>B10 - Rémunération</Text>
        <Text style={[styles.paragraph, { color: '#94a3b8', fontStyle: 'italic' }]}>
          Section non complétée
        </Text>
      </View>
    );
  }

  const data = disclosure.data || {};

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>B10 - Rémunération</Text>
      <View style={styles.row}>
        <Text style={styles.label}>Écart de rémunération H/F</Text>
        <Text style={styles.value}>{data.genderPayGapPct ? `${data.genderPayGapPct}%` : '-'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Salaire médian</Text>
        <Text style={styles.value}>
          {data.medianSalaryEuros ? `${Number(data.medianSalaryEuros).toLocaleString('fr-FR')} €` : '-'}
        </Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Ratio dirigeant/médian</Text>
        <Text style={styles.value}>{data.ceoPayRatio || '-'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Heures de formation</Text>
        <Text style={styles.value}>{data.trainingHours || '-'}</Text>
      </View>
    </View>
  );
}
