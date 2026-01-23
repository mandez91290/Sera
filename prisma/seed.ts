import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ADEME Base Carbone factors for France (2024 values)
const emissionFactors = [
  // Scope 2 - Electricity
  {
    ademeId: 'elec_france_2024',
    category: 'electricity',
    name: 'Électricité réseau France',
    nameEn: 'French grid electricity',
    factorKgCO2e: 0.052,
    unit: 'kWh',
    scope: 2,
    validFrom: new Date('2024-01-01'),
    source: 'ADEME Base Carbone',
    sourceUrl: 'https://base-empreinte.ademe.fr/',
  },
  {
    ademeId: 'elec_eu_average',
    category: 'electricity',
    name: 'Électricité réseau Europe (moyenne)',
    nameEn: 'EU average grid electricity',
    factorKgCO2e: 0.276,
    unit: 'kWh',
    scope: 2,
    validFrom: new Date('2024-01-01'),
    source: 'ADEME Base Carbone',
  },

  // Scope 1 - Natural Gas
  {
    ademeId: 'gaz_nat_kwh',
    category: 'natural_gas',
    name: 'Gaz naturel',
    nameEn: 'Natural gas',
    factorKgCO2e: 0.205,
    unit: 'kWh',
    scope: 1,
    validFrom: new Date('2024-01-01'),
    source: 'ADEME Base Carbone',
  },

  // Scope 1 - Fuel Oil (Fioul domestique)
  {
    ademeId: 'fioul_domestique',
    category: 'fuel_oil',
    name: 'Fioul domestique',
    nameEn: 'Heating oil',
    factorKgCO2e: 3.25,
    unit: 'liter',
    scope: 1,
    validFrom: new Date('2024-01-01'),
    source: 'ADEME Base Carbone',
  },

  // Scope 1 - Propane
  {
    ademeId: 'propane',
    category: 'propane',
    name: 'Propane',
    nameEn: 'Propane',
    factorKgCO2e: 1.53,
    unit: 'liter',
    scope: 1,
    validFrom: new Date('2024-01-01'),
    source: 'ADEME Base Carbone',
  },

  // Scope 1 - Diesel (Fleet)
  {
    ademeId: 'diesel_routier',
    category: 'transport_fuel',
    name: 'Diesel routier',
    nameEn: 'Road diesel',
    factorKgCO2e: 3.1,
    unit: 'liter',
    scope: 1,
    validFrom: new Date('2024-01-01'),
    source: 'ADEME Base Carbone',
  },

  // Scope 1 - Petrol (Fleet)
  {
    ademeId: 'essence_sp95',
    category: 'transport_fuel',
    name: 'Essence SP95',
    nameEn: 'Petrol SP95',
    factorKgCO2e: 2.8,
    unit: 'liter',
    scope: 1,
    validFrom: new Date('2024-01-01'),
    source: 'ADEME Base Carbone',
  },

  // Scope 1 - Butane
  {
    ademeId: 'butane',
    category: 'lpg',
    name: 'Butane',
    nameEn: 'Butane',
    factorKgCO2e: 1.54,
    unit: 'liter',
    scope: 1,
    validFrom: new Date('2024-01-01'),
    source: 'ADEME Base Carbone',
  },

  // Scope 1 - Coal
  {
    ademeId: 'charbon',
    category: 'coal',
    name: 'Charbon',
    nameEn: 'Coal',
    factorKgCO2e: 0.342,
    unit: 'kWh',
    scope: 1,
    validFrom: new Date('2024-01-01'),
    source: 'ADEME Base Carbone',
  },

  // Scope 1 - Wood pellets
  {
    ademeId: 'granules_bois',
    category: 'biomass',
    name: 'Granulés de bois',
    nameEn: 'Wood pellets',
    factorKgCO2e: 0.03,
    unit: 'kWh',
    scope: 1,
    validFrom: new Date('2024-01-01'),
    source: 'ADEME Base Carbone',
  },

  // Scope 2 - District heating France
  {
    ademeId: 'reseau_chaleur_fr',
    category: 'district_heating',
    name: 'Réseau de chaleur France (moyenne)',
    nameEn: 'District heating France (average)',
    factorKgCO2e: 0.109,
    unit: 'kWh',
    scope: 2,
    validFrom: new Date('2024-01-01'),
    source: 'ADEME Base Carbone',
  },
];

async function main() {
  console.log('Seeding emission factors...');

  for (const factor of emissionFactors) {
    await prisma.emissionFactor.upsert({
      where: { ademeId: factor.ademeId },
      update: factor,
      create: factor,
    });
  }

  console.log(`Seeded ${emissionFactors.length} emission factors`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
