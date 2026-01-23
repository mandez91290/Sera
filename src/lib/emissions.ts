/**
 * VSME-Easy Emissions Calculator
 * Uses ADEME Base Carbone emission factors for France
 *
 * All factors are in kg CO2e per unit
 */

// ADEME Base Carbone® emission factors (2024)
export const EMISSION_FACTORS = {
  // Electricity (kg CO2e / kWh)
  electricity: {
    GRID_FRANCE: 0.052, // Mix moyen France continental
    GRID_EU_AVERAGE: 0.42, // Mix moyen Europe
    RENEWABLE_CERTIFIED: 0.006, // Électricité verte certifiée GO
    SELF_GENERATED_SOLAR: 0.025, // Photovoltaïque
    SELF_GENERATED_WIND: 0.013, // Éolien
  },

  // Natural Gas (kg CO2e / kWh PCI)
  naturalGas: 0.205,

  // Fuel Oil (kg CO2e / liter)
  fuelOil: 3.25,

  // Vehicle Fuels (kg CO2e / liter)
  diesel: 3.1,
  petrol: 2.8,

  // Propane (kg CO2e / liter)
  propane: 1.53,
} as const;

export type ElectricitySource = keyof typeof EMISSION_FACTORS.electricity;

export interface EnergyInput {
  electricityKwh?: number | null;
  electricitySource?: ElectricitySource;
  naturalGasKwh?: number | null;
  fuelOilLiters?: number | null;
  vehicleFuelLiters?: number | null;
  propaneLiters?: number | null;
}

export interface EmissionsResult {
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
}

/**
 * Calculate GHG emissions from energy consumption data
 * Returns emissions in tonnes CO2 equivalent (tCO2e)
 */
export function calculateEmissions(input: EnergyInput): EmissionsResult {
  const breakdown: EmissionsResult['breakdown'] = [];

  // Scope 1: Direct emissions (combustion on-site)

  // Natural gas
  const naturalGasEmissions = input.naturalGasKwh
    ? input.naturalGasKwh * EMISSION_FACTORS.naturalGas
    : 0;
  if (input.naturalGasKwh) {
    breakdown.push({
      source: 'Gaz naturel',
      scope: 1,
      consumption: input.naturalGasKwh,
      unit: 'kWh',
      factor: EMISSION_FACTORS.naturalGas,
      emissions: naturalGasEmissions,
    });
  }

  // Fuel oil
  const fuelOilEmissions = input.fuelOilLiters
    ? input.fuelOilLiters * EMISSION_FACTORS.fuelOil
    : 0;
  if (input.fuelOilLiters) {
    breakdown.push({
      source: 'Fioul domestique',
      scope: 1,
      consumption: input.fuelOilLiters,
      unit: 'litres',
      factor: EMISSION_FACTORS.fuelOil,
      emissions: fuelOilEmissions,
    });
  }

  // Vehicle fuel (assuming diesel as default)
  const vehicleFuelEmissions = input.vehicleFuelLiters
    ? input.vehicleFuelLiters * EMISSION_FACTORS.diesel
    : 0;
  if (input.vehicleFuelLiters) {
    breakdown.push({
      source: 'Carburant véhicules',
      scope: 1,
      consumption: input.vehicleFuelLiters,
      unit: 'litres',
      factor: EMISSION_FACTORS.diesel,
      emissions: vehicleFuelEmissions,
    });
  }

  // Propane
  const propaneEmissions = input.propaneLiters
    ? input.propaneLiters * EMISSION_FACTORS.propane
    : 0;
  if (input.propaneLiters) {
    breakdown.push({
      source: 'Propane',
      scope: 1,
      consumption: input.propaneLiters,
      unit: 'litres',
      factor: EMISSION_FACTORS.propane,
      emissions: propaneEmissions,
    });
  }

  const scope1Total =
    naturalGasEmissions + fuelOilEmissions + vehicleFuelEmissions + propaneEmissions;

  // Scope 2: Indirect emissions (purchased electricity)
  const electricitySource = input.electricitySource || 'GRID_FRANCE';
  const electricityFactor = EMISSION_FACTORS.electricity[electricitySource];
  const electricityEmissions = input.electricityKwh
    ? input.electricityKwh * electricityFactor
    : 0;

  if (input.electricityKwh) {
    breakdown.push({
      source: 'Électricité',
      scope: 2,
      consumption: input.electricityKwh,
      unit: 'kWh',
      factor: electricityFactor,
      emissions: electricityEmissions,
    });
  }

  const scope2Total = electricityEmissions;

  // Convert from kg to tonnes (/ 1000)
  return {
    scope1: {
      naturalGas: naturalGasEmissions / 1000,
      fuelOil: fuelOilEmissions / 1000,
      vehicleFuel: vehicleFuelEmissions / 1000,
      propane: propaneEmissions / 1000,
      total: scope1Total / 1000,
    },
    scope2: {
      electricity: electricityEmissions / 1000,
      total: scope2Total / 1000,
    },
    total: (scope1Total + scope2Total) / 1000,
    breakdown: breakdown.map((item) => ({
      ...item,
      emissions: item.emissions / 1000, // Convert to tonnes
    })),
  };
}

/**
 * Format emissions for display
 */
export function formatEmissions(tonnes: number): string {
  if (tonnes < 0.01) {
    return `${(tonnes * 1000).toFixed(1)} kg CO2e`;
  }
  if (tonnes < 1) {
    return `${tonnes.toFixed(2)} tCO2e`;
  }
  return `${tonnes.toFixed(1)} tCO2e`;
}

/**
 * Get the emission factor label for display
 */
export function getElectricitySourceLabel(source: ElectricitySource): string {
  const labels: Record<ElectricitySource, string> = {
    GRID_FRANCE: 'Réseau France (0.052 kg/kWh)',
    GRID_EU_AVERAGE: 'Réseau Europe (0.42 kg/kWh)',
    RENEWABLE_CERTIFIED: 'Électricité verte GO (0.006 kg/kWh)',
    SELF_GENERATED_SOLAR: 'Solaire propre (0.025 kg/kWh)',
    SELF_GENERATED_WIND: 'Éolien propre (0.013 kg/kWh)',
  };
  return labels[source];
}
