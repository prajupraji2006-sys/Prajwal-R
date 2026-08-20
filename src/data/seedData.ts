import { MedicineItem, PHC, Alert, RedistributionPlan, FederatedNode, FederatedTrainingRound } from '../types';

export const MEDICINE_CATALOG: MedicineItem[] = [
  {
    id: 'med-amox',
    name: 'Amoxicillin 500mg',
    category: 'Antibiotics',
    dosageForm: 'Capsule',
    unit: 'strips',
    standardDailyRatePer100Patients: 38,
    criticality: 'Essential'
  },
  {
    id: 'med-para',
    name: 'Paracetamol 500mg',
    category: 'Analgesics',
    dosageForm: 'Tablet',
    unit: 'strips',
    standardDailyRatePer100Patients: 75,
    criticality: 'Essential'
  },
  {
    id: 'med-ors',
    name: 'Oral Rehydration Salts (ORS)',
    category: 'IV & Hydration',
    dosageForm: 'Sachet 21.8g',
    unit: 'sachets',
    standardDailyRatePer100Patients: 45,
    criticality: 'Essential'
  },
  {
    id: 'med-azith',
    name: 'Azithromycin 500mg',
    category: 'Antibiotics',
    dosageForm: 'Tablet',
    unit: 'strips',
    standardDailyRatePer100Patients: 22,
    criticality: 'Vital'
  },
  {
    id: 'med-insul',
    name: 'Human Regular Insulin',
    category: 'Emergency & Critical',
    dosageForm: '10ml Vial (100 IU/ml)',
    unit: 'vials',
    standardDailyRatePer100Patients: 8,
    criticality: 'Vital'
  },
  {
    id: 'med-ivf',
    name: 'IV Fluids (Normal Saline 0.9%)',
    category: 'IV & Hydration',
    dosageForm: '500ml Bottle',
    unit: 'bottles',
    standardDailyRatePer100Patients: 30,
    criticality: 'Essential'
  },
  {
    id: 'med-mal',
    name: 'Artemether + Lumefantrine (Antimalarial)',
    category: 'Antimalarial',
    dosageForm: 'Tablet 20/120mg',
    unit: 'strips',
    standardDailyRatePer100Patients: 14,
    criticality: 'Vital'
  },
  {
    id: 'med-zinc',
    name: 'Zinc Sulfate 20mg',
    category: 'Essential Nutrition',
    dosageForm: 'Tablet',
    unit: 'strips',
    standardDailyRatePer100Patients: 32,
    criticality: 'Desirable'
  },
  {
    id: 'med-doxy',
    name: 'Doxycycline 100mg',
    category: 'Antibiotics',
    dosageForm: 'Capsule',
    unit: 'strips',
    standardDailyRatePer100Patients: 16,
    criticality: 'Vital'
  },
  {
    id: 'med-metf',
    name: 'Metformin 500mg',
    category: 'Chronic Care',
    dosageForm: 'Tablet',
    unit: 'strips',
    standardDailyRatePer100Patients: 50,
    criticality: 'Essential'
  }
];

export const DISTRICTS_LIST = [
  { name: 'Mysuru', state: 'Karnataka', center: { lat: 12.2958, lng: 76.6394 } },
  { name: 'Bengaluru Rural', state: 'Karnataka', center: { lat: 13.2289, lng: 77.5855 } },
  { name: 'Mandya', state: 'Karnataka', center: { lat: 12.5218, lng: 76.8951 } },
  { name: 'Hassan', state: 'Karnataka', center: { lat: 13.0072, lng: 76.1032 } },
  { name: 'Belagavi', state: 'Karnataka', center: { lat: 15.8497, lng: 74.4977 } },
  { name: 'Pune', state: 'Maharashtra', center: { lat: 18.5204, lng: 73.8567 } },
  { name: 'Kolhapur', state: 'Maharashtra', center: { lat: 16.7050, lng: 74.2433 } },
  { name: 'Coimbatore', state: 'Tamil Nadu', center: { lat: 11.0168, lng: 76.9558 } },
  { name: 'Madurai', state: 'Tamil Nadu', center: { lat: 9.9252, lng: 78.1198 } },
  { name: 'Kozhikode', state: 'Kerala', center: { lat: 11.2588, lng: 75.7804 } },
  { name: 'Wayanad', state: 'Kerala', center: { lat: 11.6854, lng: 76.1320 } },
  { name: 'Hyderabad Rural', state: 'Telangana', center: { lat: 17.3850, lng: 78.4867 } },
  { name: 'Mahabubnagar', state: 'Telangana', center: { lat: 16.7488, lng: 77.9859 } },
  { name: 'Shimoga', state: 'Karnataka', center: { lat: 13.9299, lng: 75.5681 } },
  { name: 'Tumakuru', state: 'Karnataka', center: { lat: 13.3379, lng: 77.1010 } }
];

// Helper to generate realistic trend series
function generateTrendSeries(base: number, volatility: number, trendMultiplier = 1): number[] {
  const series: number[] = [];
  let current = base;
  for (let i = 0; i < 30; i++) {
    const factor = 1 + (Math.sin(i * 0.4) * 0.15) + ((Math.random() - 0.48) * volatility);
    current = Math.max(10, Math.round(base * factor * (1 + (i / 30) * (trendMultiplier - 1))));
    series.push(current);
  }
  return series;
}

export function generateSeedPHCs(): PHC[] {
  const phcs: PHC[] = [];

  // 1. SPECIFIC PROMPT PHCs:
  // PHC Mysuru 042 (Nanjangud North) - Critical Amoxicillin Stockout Risk
  const hist042 = generateTrendSeries(140, 0.2, 1.28);
  const forecast042 = generateTrendSeries(180, 0.15, 1.35);
  phcs.push({
    id: 'phc-mys-042',
    name: 'PHC Mysuru 042 (Nanjangud North)',
    code: 'KA-MYS-042',
    district: 'Mysuru',
    state: 'Karnataka',
    populationServed: 34200,
    coordinates: { lat: 12.1189, lng: 76.6836 },
    patientCountToday: 184,
    patientCountYesterday: 162,
    historicalFootfall30d: hist042,
    predictedFootfall30d: forecast042,
    bedCapacity: {
      total: 24,
      occupied: 22,
      available: 2,
      icuBeds: 4,
      icuOccupied: 4,
      emergencyBeds: 6,
      emergencyOccupied: 5,
      occupancyRate: 91.7,
      predictedOccupancy7d: 95.8,
      predictedOccupancy14d: 98.0
    },
    workforce: {
      doctors: { present: 2, required: 3, sanctioned: 3 },
      nurses: { present: 4, required: 6, sanctioned: 6 },
      pharmacists: { present: 1, required: 2, sanctioned: 2 },
      labTechnicians: { present: 1, required: 2, sanctioned: 2 },
      overallAttendancePct: 61.5
    },
    medicines: {
      'med-amox': {
        medicineId: 'med-amox',
        name: 'Amoxicillin 500mg',
        category: 'Antibiotics',
        unit: 'strips',
        currentStock: 260, // dangerously low!
        dailyConsumption: 65,
        safetyStock: 450,
        daysRemaining: 4,
        predictedDemand7d: 520,
        predictedDemand14d: 1100,
        predictedDemand30d: 2400,
        stockOutProbability: 91,
        risk: 'critical',
        batchNo: 'AMX-2025-098',
        expiryDate: '2027-04-30',
        leadTimeDays: 7
      },
      'med-para': {
        medicineId: 'med-para',
        name: 'Paracetamol 500mg',
        category: 'Analgesics',
        unit: 'strips',
        currentStock: 950,
        dailyConsumption: 120,
        safetyStock: 800,
        daysRemaining: 7.9,
        predictedDemand7d: 980,
        predictedDemand14d: 2100,
        predictedDemand30d: 4600,
        stockOutProbability: 48,
        risk: 'warning',
        batchNo: 'PCM-2025-112',
        expiryDate: '2027-11-15',
        leadTimeDays: 5
      },
      'med-ors': {
        medicineId: 'med-ors',
        name: 'Oral Rehydration Salts (ORS)',
        category: 'IV & Hydration',
        unit: 'sachets',
        currentStock: 1200,
        dailyConsumption: 70,
        safetyStock: 500,
        daysRemaining: 17.1,
        predictedDemand7d: 560,
        predictedDemand14d: 1180,
        predictedDemand30d: 2600,
        stockOutProbability: 14,
        risk: 'healthy',
        batchNo: 'ORS-2025-044',
        expiryDate: '2028-01-20',
        leadTimeDays: 4
      },
      'med-azith': {
        medicineId: 'med-azith',
        name: 'Azithromycin 500mg',
        category: 'Antibiotics',
        unit: 'strips',
        currentStock: 340,
        dailyConsumption: 30,
        safetyStock: 250,
        daysRemaining: 11.3,
        predictedDemand7d: 260,
        predictedDemand14d: 540,
        predictedDemand30d: 1200,
        stockOutProbability: 28,
        risk: 'healthy',
        batchNo: 'AZT-2025-081',
        expiryDate: '2026-12-10',
        leadTimeDays: 6
      },
      'med-ivf': {
        medicineId: 'med-ivf',
        name: 'IV Fluids (Normal Saline 0.9%)',
        category: 'IV & Hydration',
        unit: 'bottles',
        currentStock: 180,
        dailyConsumption: 40,
        safetyStock: 200,
        daysRemaining: 4.5,
        predictedDemand7d: 340,
        predictedDemand14d: 720,
        predictedDemand30d: 1600,
        stockOutProbability: 82,
        risk: 'critical',
        batchNo: 'IVF-2025-301',
        expiryDate: '2027-08-14',
        leadTimeDays: 5
      },
      'med-insul': {
        medicineId: 'med-insul',
        name: 'Human Regular Insulin',
        category: 'Emergency & Critical',
        unit: 'vials',
        currentStock: 65,
        dailyConsumption: 10,
        safetyStock: 50,
        daysRemaining: 6.5,
        predictedDemand7d: 82,
        predictedDemand14d: 170,
        predictedDemand30d: 380,
        stockOutProbability: 62,
        risk: 'warning',
        batchNo: 'INS-2025-019',
        expiryDate: '2026-09-30',
        leadTimeDays: 8
      },
      'med-mal': {
        medicineId: 'med-mal',
        name: 'Artemether + Lumefantrine',
        category: 'Antimalarial',
        unit: 'strips',
        currentStock: 210,
        dailyConsumption: 15,
        safetyStock: 120,
        daysRemaining: 14,
        predictedDemand7d: 120,
        predictedDemand14d: 260,
        predictedDemand30d: 590,
        stockOutProbability: 18,
        risk: 'healthy',
        batchNo: 'MAL-2025-055',
        expiryDate: '2027-05-18',
        leadTimeDays: 6
      },
      'med-zinc': {
        medicineId: 'med-zinc',
        name: 'Zinc Sulfate 20mg',
        category: 'Essential Nutrition',
        unit: 'strips',
        currentStock: 480,
        dailyConsumption: 25,
        safetyStock: 200,
        daysRemaining: 19.2,
        predictedDemand7d: 200,
        predictedDemand14d: 430,
        predictedDemand30d: 960,
        stockOutProbability: 8,
        risk: 'healthy',
        batchNo: 'ZNC-2025-012',
        expiryDate: '2028-03-15',
        leadTimeDays: 4
      },
      'med-doxy': {
        medicineId: 'med-doxy',
        name: 'Doxycycline 100mg',
        category: 'Antibiotics',
        unit: 'strips',
        currentStock: 190,
        dailyConsumption: 20,
        safetyStock: 150,
        daysRemaining: 9.5,
        predictedDemand7d: 160,
        predictedDemand14d: 340,
        predictedDemand30d: 760,
        stockOutProbability: 35,
        risk: 'warning',
        batchNo: 'DOX-2025-042',
        expiryDate: '2027-02-28',
        leadTimeDays: 5
      },
      'med-metf': {
        medicineId: 'med-metf',
        name: 'Metformin 500mg',
        category: 'Chronic Care',
        unit: 'strips',
        currentStock: 680,
        dailyConsumption: 40,
        safetyStock: 300,
        daysRemaining: 17.0,
        predictedDemand7d: 310,
        predictedDemand14d: 650,
        predictedDemand30d: 1450,
        stockOutProbability: 11,
        risk: 'healthy',
        batchNo: 'MET-2025-077',
        expiryDate: '2027-10-10',
        leadTimeDays: 5
      }
    },
    medicineHealthScore: 48.2,
    aiHealthScore: 42.5,
    riskLevel: 'critical',
    activeSurgeNotice: 'Respiratory infection spike (+28% footfall); Amoxicillin & IV fluids near depletion.',
    distanceFromDistrictHubKm: 24.5
  });

  // 2. PHC Mysuru 038 (T. Narasipura East) - Healthy Surplus
  const hist038 = generateTrendSeries(95, 0.1, 1.02);
  const forecast038 = generateTrendSeries(98, 0.1, 1.04);
  phcs.push({
    id: 'phc-mys-038',
    name: 'PHC Mysuru 038 (T. Narasipura East)',
    code: 'KA-MYS-038',
    district: 'Mysuru',
    state: 'Karnataka',
    populationServed: 28900,
    coordinates: { lat: 12.2150, lng: 76.9020 },
    patientCountToday: 98,
    patientCountYesterday: 94,
    historicalFootfall30d: hist038,
    predictedFootfall30d: forecast038,
    bedCapacity: {
      total: 20,
      occupied: 9,
      available: 11,
      icuBeds: 2,
      icuOccupied: 1,
      emergencyBeds: 4,
      emergencyOccupied: 1,
      occupancyRate: 45.0,
      predictedOccupancy7d: 48.0,
      predictedOccupancy14d: 50.0
    },
    workforce: {
      doctors: { present: 3, required: 3, sanctioned: 3 },
      nurses: { present: 6, required: 6, sanctioned: 6 },
      pharmacists: { present: 2, required: 2, sanctioned: 2 },
      labTechnicians: { present: 2, required: 2, sanctioned: 2 },
      overallAttendancePct: 100.0
    },
    medicines: {
      'med-amox': {
        medicineId: 'med-amox',
        name: 'Amoxicillin 500mg',
        category: 'Antibiotics',
        unit: 'strips',
        currentStock: 2800, // Rich surplus!
        dailyConsumption: 35,
        safetyStock: 600,
        daysRemaining: 80,
        predictedDemand7d: 260,
        predictedDemand14d: 550,
        predictedDemand30d: 1200,
        stockOutProbability: 3,
        risk: 'healthy',
        batchNo: 'AMX-2025-110',
        expiryDate: '2027-09-30',
        leadTimeDays: 4
      },
      'med-para': {
        medicineId: 'med-para',
        name: 'Paracetamol 500mg',
        category: 'Analgesics',
        unit: 'strips',
        currentStock: 3200,
        dailyConsumption: 65,
        safetyStock: 900,
        daysRemaining: 49.2,
        predictedDemand7d: 490,
        predictedDemand14d: 1050,
        predictedDemand30d: 2300,
        stockOutProbability: 4,
        risk: 'healthy',
        batchNo: 'PCM-2025-201',
        expiryDate: '2027-12-31',
        leadTimeDays: 4
      },
      'med-ors': {
        medicineId: 'med-ors',
        name: 'Oral Rehydration Salts (ORS)',
        category: 'IV & Hydration',
        unit: 'sachets',
        currentStock: 2400,
        dailyConsumption: 40,
        safetyStock: 500,
        daysRemaining: 60,
        predictedDemand7d: 300,
        predictedDemand14d: 640,
        predictedDemand30d: 1400,
        stockOutProbability: 2,
        risk: 'healthy',
        batchNo: 'ORS-2025-090',
        expiryDate: '2028-02-15',
        leadTimeDays: 4
      },
      'med-azith': {
        medicineId: 'med-azith',
        name: 'Azithromycin 500mg',
        category: 'Antibiotics',
        unit: 'strips',
        currentStock: 890,
        dailyConsumption: 18,
        safetyStock: 200,
        daysRemaining: 49.4,
        predictedDemand7d: 140,
        predictedDemand14d: 290,
        predictedDemand30d: 650,
        stockOutProbability: 5,
        risk: 'healthy',
        batchNo: 'AZT-2025-104',
        expiryDate: '2027-06-30',
        leadTimeDays: 5
      },
      'med-ivf': {
        medicineId: 'med-ivf',
        name: 'IV Fluids (Normal Saline 0.9%)',
        category: 'IV & Hydration',
        unit: 'bottles',
        currentStock: 620,
        dailyConsumption: 18,
        safetyStock: 150,
        daysRemaining: 34.4,
        predictedDemand7d: 140,
        predictedDemand14d: 300,
        predictedDemand30d: 680,
        stockOutProbability: 6,
        risk: 'healthy',
        batchNo: 'IVF-2025-190',
        expiryDate: '2027-10-15',
        leadTimeDays: 4
      },
      'med-insul': {
        medicineId: 'med-insul',
        name: 'Human Regular Insulin',
        category: 'Emergency & Critical',
        unit: 'vials',
        currentStock: 180,
        dailyConsumption: 6,
        safetyStock: 40,
        daysRemaining: 30,
        predictedDemand7d: 48,
        predictedDemand14d: 100,
        predictedDemand30d: 220,
        stockOutProbability: 5,
        risk: 'healthy',
        batchNo: 'INS-2025-088',
        expiryDate: '2026-11-20',
        leadTimeDays: 5
      },
      'med-mal': {
        medicineId: 'med-mal',
        name: 'Artemether + Lumefantrine',
        category: 'Antimalarial',
        unit: 'strips',
        currentStock: 450,
        dailyConsumption: 8,
        safetyStock: 100,
        daysRemaining: 56.2,
        predictedDemand7d: 65,
        predictedDemand14d: 140,
        predictedDemand30d: 310,
        stockOutProbability: 3,
        risk: 'healthy',
        batchNo: 'MAL-2025-110',
        expiryDate: '2027-08-22',
        leadTimeDays: 5
      },
      'med-zinc': {
        medicineId: 'med-zinc',
        name: 'Zinc Sulfate 20mg',
        category: 'Essential Nutrition',
        unit: 'strips',
        currentStock: 820,
        dailyConsumption: 18,
        safetyStock: 150,
        daysRemaining: 45.5,
        predictedDemand7d: 140,
        predictedDemand14d: 300,
        predictedDemand30d: 670,
        stockOutProbability: 4,
        risk: 'healthy',
        batchNo: 'ZNC-2025-089',
        expiryDate: '2028-04-10',
        leadTimeDays: 4
      },
      'med-doxy': {
        medicineId: 'med-doxy',
        name: 'Doxycycline 100mg',
        category: 'Antibiotics',
        unit: 'strips',
        currentStock: 520,
        dailyConsumption: 12,
        safetyStock: 120,
        daysRemaining: 43.3,
        predictedDemand7d: 95,
        predictedDemand14d: 200,
        predictedDemand30d: 460,
        stockOutProbability: 4,
        risk: 'healthy',
        batchNo: 'DOX-2025-102',
        expiryDate: '2027-05-31',
        leadTimeDays: 4
      },
      'med-metf': {
        medicineId: 'med-metf',
        name: 'Metformin 500mg',
        category: 'Chronic Care',
        unit: 'strips',
        currentStock: 1400,
        dailyConsumption: 30,
        safetyStock: 250,
        daysRemaining: 46.6,
        predictedDemand7d: 230,
        predictedDemand14d: 490,
        predictedDemand30d: 1100,
        stockOutProbability: 3,
        risk: 'healthy',
        batchNo: 'MET-2025-144',
        expiryDate: '2027-11-25',
        leadTimeDays: 4
      }
    },
    medicineHealthScore: 98.4,
    aiHealthScore: 97.2,
    riskLevel: 'healthy',
    distanceFromDistrictHubKm: 18.4
  });

  // Generate 48 additional diverse PHCs across our 15 districts (total 50 PHCs)
  const phcNamesByDistrict: Record<string, string[]> = {
    'Mysuru': ['Hunsur West', 'K.R. Nagar', 'Piriyapatna', 'Saragur Central'],
    'Bengaluru Rural': ['Devanahalli Urban', 'Nelamangala North', 'Doddaballapura East', 'Hoskote South'],
    'Mandya': ['Maddur South', 'Pandavapura', 'Srirangapatna', 'Nagamangala West'],
    'Hassan': ['Channarayapatna', 'Arasikere', 'Alur Ghat', 'Holenarasipura'],
    'Belagavi': ['Gokak Falls', 'Chikkodi', 'Khanapur Border', 'Bailhongal'],
    'Pune': ['Haveli North', 'Shirur East', 'Baramati Central', 'Junnar Valley'],
    'Kolhapur': ['Karveer South', 'Hatkanangle', 'Radhanagari', 'Gadhinglaj'],
    'Coimbatore': ['Pollachi Town', 'Mettupalayam Hills', 'Sulur Airbase', 'Annur North'],
    'Madurai': ['Melur Rural', 'Usilampatti', 'Thiruparankundram', 'Vadipatti'],
    'Kozhikode': ['Vadakara Coast', 'Koyilandy', 'Thamarassery Ghats', 'Balussery'],
    'Wayanad': ['Mananthavady North', 'Sulthan Bathery', 'Vythiri Tea Valley', 'Meppadi Hills'],
    'Hyderabad Rural': ['Shamshabad Airport', 'Ibrahimpatnam', 'Medchal Highway', 'Chevella Green'],
    'Mahabubnagar': ['Jadcherla Junction', 'Nagarkurnool', 'Wanaparthy', 'Shadnagar'],
    'Shimoga': ['Bhadravathi Industrial', 'Sagar Waterfall', 'Soraba West', 'Shikaripura'],
    'Tumakuru': ['Gubbi Rural', 'Kunigal Lake', 'Tiptur Coconut Valley', 'Pavagada Solar']
  };

  let counter = 1;
  for (const dist of DISTRICTS_LIST) {
    const list = phcNamesByDistrict[dist.name] || ['Sub-Center 1', 'Sub-Center 2', 'Sub-Center 3'];
    list.forEach((subName, idx) => {
      counter++;
      const codeNum = String(counter * 3 + 10).padStart(3, '0');
      const id = `phc-${dist.name.toLowerCase().replace(/\s+/g, '-')}-${codeNum}`;
      const name = `PHC ${dist.name} ${codeNum} (${subName})`;

      // Geo coordinates slight jitter around district center
      const lat = dist.center.lat + (Math.sin(counter * 1.7) * 0.18);
      const lng = dist.center.lng + (Math.cos(counter * 1.3) * 0.18);

      const pop = Math.round(22000 + (counter % 7) * 4500 + Math.random() * 3000);
      const isCritical = counter === 7 || counter === 14 || counter === 29 || counter === 41 || counter === 47;
      const isWarning = !isCritical && (counter % 3 === 0 || counter === 11 || counter === 22 || counter === 37);

      const baseLoad = isCritical ? 150 : isWarning ? 110 : 85;
      const trendMult = isCritical ? 1.32 : isWarning ? 1.15 : 1.01;
      const histFootfall = generateTrendSeries(baseLoad, 0.15, 1.0);
      const predFootfall = generateTrendSeries(baseLoad, 0.12, trendMult);

      const totalBeds = 16 + (counter % 4) * 4;
      const occupiedBeds = isCritical
        ? Math.min(totalBeds, Math.round(totalBeds * 0.92))
        : isWarning
        ? Math.round(totalBeds * 0.76)
        : Math.round(totalBeds * 0.45);
      const availBeds = Math.max(0, totalBeds - occupiedBeds);
      const icuTotal = Math.max(2, Math.round(totalBeds * 0.15));
      const icuOcc = isCritical ? icuTotal : Math.min(icuTotal, Math.round(icuTotal * 0.5));
      const emgTotal = Math.max(3, Math.round(totalBeds * 0.25));
      const emgOcc = isCritical ? emgTotal - 1 : Math.round(emgTotal * 0.4);

      const medStocks: Record<string, any> = {};
      let totalStockScore = 0;

      MEDICINE_CATALOG.forEach((med) => {
        const standardUse = Math.round((baseLoad / 100) * med.standardDailyRatePer100Patients);
        let stockMultiplier = isCritical ? (med.id === 'med-para' || med.id === 'med-ivf' ? 3.5 : 12) : isWarning ? 18 : 35;
        if (counter % 5 === 0 && med.id === 'med-ors') stockMultiplier = 4.2; // slight deficiency in ORS for some
        if (counter % 6 === 0 && med.id === 'med-insul') stockMultiplier = 5.0;

        const currentStock = Math.round(standardUse * stockMultiplier);
        const safetyStock = Math.round(standardUse * 10);
        const daysRem = Number((currentStock / Math.max(1, standardUse)).toFixed(1));
        const stockOutProb = daysRem <= 4 ? 89 : daysRem <= 7 ? 68 : daysRem <= 14 ? 32 : 5;
        const medRisk = stockOutProb >= 75 ? 'critical' : stockOutProb >= 40 ? 'warning' : 'healthy';

        medStocks[med.id] = {
          medicineId: med.id,
          name: med.name,
          category: med.category,
          unit: med.unit,
          currentStock,
          dailyConsumption: standardUse,
          safetyStock,
          daysRemaining: daysRem,
          predictedDemand7d: Math.round(standardUse * 7 * (isCritical ? 1.25 : 1.05)),
          predictedDemand14d: Math.round(standardUse * 14 * (isCritical ? 1.3 : 1.05)),
          predictedDemand30d: Math.round(standardUse * 30 * (isCritical ? 1.35 : 1.05)),
          stockOutProbability: stockOutProb,
          risk: medRisk,
          batchNo: `${med.name.substring(0, 3).toUpperCase()}-2025-${100 + counter}`,
          expiryDate: `2027-0${((counter % 9) + 1)}-15`,
          leadTimeDays: 4 + (counter % 4)
        };

        totalStockScore += (100 - stockOutProb);
      });

      const avgMedHealth = Number((totalStockScore / MEDICINE_CATALOG.length).toFixed(1));
      const aiScore = isCritical
        ? Number((35 + Math.random() * 15).toFixed(1))
        : isWarning
        ? Number((65 + Math.random() * 15).toFixed(1))
        : Number((88 + Math.random() * 10).toFixed(1));

      const docReq = 2 + (counter % 2);
      const docPres = isCritical ? Math.max(1, docReq - 1) : docReq;
      const nurseReq = 4 + (counter % 3) * 2;
      const nursePres = isCritical ? Math.max(2, nurseReq - 2) : nurseReq;

      phcs.push({
        id,
        name,
        code: `${dist.state.substring(0, 2).toUpperCase()}-${dist.name.substring(0, 3).toUpperCase()}-${codeNum}`,
        district: dist.name,
        state: dist.state,
        populationServed: pop,
        coordinates: { lat, lng },
        patientCountToday: baseLoad,
        patientCountYesterday: Math.round(baseLoad * 0.94),
        historicalFootfall30d: histFootfall,
        predictedFootfall30d: predFootfall,
        bedCapacity: {
          total: totalBeds,
          occupied: occupiedBeds,
          available: availBeds,
          icuBeds: icuTotal,
          icuOccupied: icuOcc,
          emergencyBeds: emgTotal,
          emergencyOccupied: emgOcc,
          occupancyRate: Number(((occupiedBeds / totalBeds) * 100).toFixed(1)),
          predictedOccupancy7d: Number(((occupiedBeds / totalBeds) * 100 * (isCritical ? 1.15 : 1.02)).toFixed(1)),
          predictedOccupancy14d: Number(((occupiedBeds / totalBeds) * 100 * (isCritical ? 1.25 : 1.03)).toFixed(1))
        },
        workforce: {
          doctors: { present: docPres, required: docReq, sanctioned: docReq },
          nurses: { present: nursePres, required: nurseReq, sanctioned: nurseReq },
          pharmacists: { present: 1, required: 1, sanctioned: 1 },
          labTechnicians: { present: 1, required: 1, sanctioned: 1 },
          overallAttendancePct: Number((((docPres + nursePres + 2) / (docReq + nurseReq + 2)) * 100).toFixed(1))
        },
        medicines: medStocks,
        medicineHealthScore: avgMedHealth,
        aiHealthScore: aiScore,
        riskLevel: isCritical ? 'critical' : isWarning ? 'warning' : 'healthy',
        distanceFromDistrictHubKm: Number((12 + (counter % 35)).toFixed(1))
      });
    });
  }

  return phcs;
}

export function generateSeedAlerts(phcs: PHC[]): Alert[] {
  const alerts: Alert[] = [
    {
      id: 'alert-mys-042-amox',
      phcId: 'phc-mys-042',
      phcName: 'PHC Mysuru 042 (Nanjangud North)',
      district: 'Mysuru',
      state: 'Karnataka',
      category: 'stock_out',
      severity: 'CRITICAL',
      problem: 'PHC Mysuru 042 is predicted to run out of Amoxicillin within 4 days.',
      prediction: 'Stock will drop to 0 units by Day 4 under 28% patient surge trajectory.',
      probability: 91,
      expectedTime: '4 days (approx. 96 hrs)',
      rootCause: 'Patient footfall increased +28% due to seasonal upper-respiratory infections; primary depot delivery delayed by 6 days.',
      recommendedAction: 'Transfer 300 units from PHC Mysuru 038 (18.4 km away, 42 min transit).',
      timestamp: '14 mins ago',
      status: 'active',
      relatedMedicineId: 'med-amox',
      redistributionId: 'plan-mys-042-038'
    },
    {
      id: 'alert-mys-042-ivf',
      phcId: 'phc-mys-042',
      phcName: 'PHC Mysuru 042 (Nanjangud North)',
      district: 'Mysuru',
      state: 'Karnataka',
      category: 'stock_out',
      severity: 'CRITICAL',
      problem: 'IV Fluids (Normal Saline 0.9%) inventory depleted to 4.5 days of cover.',
      prediction: 'Normal Saline buffer drops below critical clinical threshold in 72 hours.',
      probability: 82,
      expectedTime: '3.5 days',
      rootCause: 'Gastroenteritis admissions surge +34% following unseasonal monsoon showers.',
      recommendedAction: 'Redistribute 150 bottles from PHC Mandya 012 (26 km away).',
      timestamp: '28 mins ago',
      status: 'active',
      relatedMedicineId: 'med-ivf'
    },
    {
      id: 'alert-mys-bed-surge',
      phcId: 'phc-mys-042',
      phcName: 'PHC Mysuru 042 (Nanjangud North)',
      district: 'Mysuru',
      state: 'Karnataka',
      category: 'bed_capacity',
      severity: 'HIGH',
      problem: 'Bed occupancy reached 91.7% with 100% ICU bed saturation.',
      prediction: 'Inpatient overflow will require triage diversion within 36 hours.',
      probability: 88,
      expectedTime: '36 hours',
      rootCause: 'Rapid admission rate of pediatric pneumonia & viral fever cases.',
      recommendedAction: 'Activate 6 overflow transit cots and reroute stable observation cases to PHC Mysuru 038.',
      timestamp: '45 mins ago',
      status: 'active'
    },
    {
      id: 'alert-pune-workforce',
      phcId: 'phc-pune-031',
      phcName: 'PHC Pune 031 (Haveli North)',
      district: 'Pune',
      state: 'Maharashtra',
      category: 'workforce_shortage',
      severity: 'HIGH',
      problem: 'Operating with 33% nursing shortfall amid rising outpatient footfall.',
      prediction: 'Patient wait time projected to exceed 3.5 hours, increasing clinical risk.',
      probability: 84,
      expectedTime: 'Immediate',
      rootCause: 'Medical leave and emergency deployment to rural outreach vaccination drives.',
      recommendedAction: 'Temporarily reassign 2 staff nurses from PHC Pune 034 for a 7-day rotation.',
      timestamp: '1 hour ago',
      status: 'active'
    },
    {
      id: 'alert-cbe-ors',
      phcId: 'phc-coimbatore-037',
      phcName: 'PHC Coimbatore 037 (Pollachi Town)',
      district: 'Coimbatore',
      state: 'Tamil Nadu',
      category: 'stock_out',
      severity: 'MEDIUM',
      problem: 'Oral Rehydration Salts buffer approaching re-order trigger.',
      probability: 65,
      prediction: 'ORS stock will fall below safety stock in 6 days.',
      expectedTime: '6 days',
      rootCause: 'Pediatric diarrheal cases up 18% in local agrarian clusters.',
      recommendedAction: 'Expedite standard district warehouse requisition (Batch #ORS-88).',
      timestamp: '2 hours ago',
      status: 'active',
      relatedMedicineId: 'med-ors'
    },
    {
      id: 'alert-kerala-rain',
      phcId: 'phc-wayanad-049',
      phcName: 'PHC Wayanad 049 (Meppadi Hills)',
      district: 'Wayanad',
      state: 'Kerala',
      category: 'supply_delay',
      severity: 'MEDIUM',
      problem: 'Heavy terrain rainfall causing potential 48-hour supply corridor delay.',
      probability: 72,
      prediction: 'Scheduled state depot replenishment truck rescheduled.',
      expectedTime: '48 hours',
      rootCause: 'Western Ghats landslide advisory and highway diversion.',
      recommendedAction: 'Pre-position emergency kits from Kozhikode coastal distribution node.',
      timestamp: '3 hours ago',
      status: 'active'
    },
    {
      id: 'alert-hyd-insulin',
      phcId: 'phc-hyderabad-rural-055',
      phcName: 'PHC Hyderabad Rural 055 (Shamshabad Airport)',
      district: 'Hyderabad Rural',
      state: 'Telangana',
      category: 'resource_imbalance',
      severity: 'LOW',
      problem: 'Insulin cold-chain stock level exceeds 90-day consumption rate.',
      probability: 45,
      prediction: '40 vials at risk of expiring in 75 days before local consumption.',
      expectedTime: '75 days',
      rootCause: 'Over-allocation during previous quarter emergency distribution.',
      recommendedAction: 'Redistribute 50 vials to PHC Mahabubnagar 058 with active NCD clinics.',
      timestamp: '5 hours ago',
      status: 'active',
      relatedMedicineId: 'med-insul'
    }
  ];

  return alerts;
}

export function generateSeedRedistributions(): RedistributionPlan[] {
  return [
    {
      id: 'plan-mys-042-038',
      sourcePhcId: 'phc-mys-038',
      sourcePhcName: 'PHC Mysuru 038 (T. Narasipura East)',
      sourceDistrict: 'Mysuru',
      destPhcId: 'phc-mys-042',
      destPhcName: 'PHC Mysuru 042 (Nanjangud North)',
      destDistrict: 'Mysuru',
      resourceType: 'medicine',
      resourceId: 'med-amox',
      resourceName: 'Amoxicillin 500mg',
      quantity: 300,
      unit: 'strips',
      distanceKm: 18.4,
      estimatedDeliveryMinutes: 42,
      currentSourceStock: 2800,
      destinationDemand: 520,
      predictedShortage: 260,
      riskBefore: 91,
      riskAfter: 12,
      aiConfidence: 94,
      priorityScore: 93.4,
      reason: 'Source PHC retains sufficient safety stock (2,500 strips vs 600 min safety) after transfer while destination PHC is predicted to fall below critical inventory in 4 days.',
      status: 'pending',
      createdAt: '15 mins ago',
      sourceSafetyStockAfter: 2500
    },
    {
      id: 'plan-mandya-mys-ivf',
      sourcePhcId: 'phc-mys-038',
      sourcePhcName: 'PHC Mysuru 038 (T. Narasipura East)',
      sourceDistrict: 'Mysuru',
      destPhcId: 'phc-mys-042',
      destPhcName: 'PHC Mysuru 042 (Nanjangud North)',
      destDistrict: 'Mysuru',
      resourceType: 'medicine',
      resourceId: 'med-ivf',
      resourceName: 'IV Fluids (Normal Saline 0.9%)',
      quantity: 120,
      unit: 'bottles',
      distanceKm: 18.4,
      estimatedDeliveryMinutes: 42,
      currentSourceStock: 620,
      destinationDemand: 340,
      predictedShortage: 160,
      riskBefore: 82,
      riskAfter: 15,
      aiConfidence: 91,
      priorityScore: 88.7,
      reason: 'Source holds 34+ days of stock with low inpatient turnover; transfer eliminates destination stock-out risk with zero disruption to source operations.',
      status: 'pending',
      createdAt: '25 mins ago',
      sourceSafetyStockAfter: 500
    },
    {
      id: 'plan-pune-nurse-shift',
      sourcePhcId: 'phc-pune-034',
      sourcePhcName: 'PHC Pune 034 (Baramati Central)',
      sourceDistrict: 'Pune',
      destPhcId: 'phc-pune-031',
      destPhcName: 'PHC Pune 031 (Haveli North)',
      destDistrict: 'Pune',
      resourceType: 'workforce',
      resourceId: 'wf-nurse',
      resourceName: 'Staff Nurses (Clinical Rotation)',
      quantity: 2,
      unit: 'personnel',
      distanceKm: 28.6,
      estimatedDeliveryMinutes: 55,
      currentSourceStock: 6,
      destinationDemand: 6,
      predictedShortage: 2,
      riskBefore: 84,
      riskAfter: 18,
      aiConfidence: 89,
      priorityScore: 82.1,
      reason: 'Source facility currently operates at 42% bed occupancy with surplus nurse-to-bed ratio; temporary 7-day reassignment balances regional nurse workloads.',
      status: 'pending',
      createdAt: '50 mins ago',
      sourceSafetyStockAfter: 4
    },
    {
      id: 'plan-cbe-ors-shift',
      sourcePhcId: 'phc-coimbatore-039',
      sourcePhcName: 'PHC Coimbatore 039 (Sulur Airbase)',
      sourceDistrict: 'Coimbatore',
      destPhcId: 'phc-coimbatore-037',
      destPhcName: 'PHC Coimbatore 037 (Pollachi Town)',
      destDistrict: 'Coimbatore',
      resourceType: 'medicine',
      resourceId: 'med-ors',
      resourceName: 'Oral Rehydration Salts (ORS)',
      quantity: 500,
      unit: 'sachets',
      distanceKm: 34.1,
      estimatedDeliveryMinutes: 62,
      currentSourceStock: 2200,
      destinationDemand: 750,
      predictedShortage: 380,
      riskBefore: 65,
      riskAfter: 9,
      aiConfidence: 96,
      priorityScore: 78.4,
      reason: 'Reduces stock-out vulnerability in high-density agrarian corridor while optimizing shelf-life rotation at source depot.',
      status: 'pending',
      createdAt: '1.5 hrs ago',
      sourceSafetyStockAfter: 1700
    }
  ];
}

export const FEDERATED_NODES_SEED: FederatedNode[] = [
  {
    countryId: 'node-ind',
    countryName: 'India',
    flag: '🇮🇳',
    flagEmoji: '🇮🇳',
    dataVolumeRecords: 4850000,
    recordsTrained: 4850000,
    facilitiesCount: 1840,
    modelVersion: 'v3.4.2-ind',
    localAccuracy: 88.2,
    trainingStatus: 'synced',
    lastRoundTimestamp: '12 mins ago',
    contributionWeight: 0.32,
    localEpochs: 25,
    activeFeaturesCount: 42,
    latencyMs: 42,
    privacyEpsilon: 0.88
  },
  {
    countryId: 'node-bra',
    countryName: 'Brazil',
    flag: '🇧🇷',
    flagEmoji: '🇧🇷',
    dataVolumeRecords: 3420000,
    recordsTrained: 3420000,
    facilitiesCount: 1250,
    modelVersion: 'v3.4.2-bra',
    localAccuracy: 86.7,
    trainingStatus: 'synced',
    lastRoundTimestamp: '18 mins ago',
    contributionWeight: 0.24,
    localEpochs: 20,
    activeFeaturesCount: 38,
    latencyMs: 118,
    privacyEpsilon: 0.88
  },
  {
    countryId: 'node-chn',
    countryName: 'China',
    flag: '🇨🇳',
    flagEmoji: '🇨🇳',
    dataVolumeRecords: 6100000,
    recordsTrained: 6100000,
    facilitiesCount: 2400,
    modelVersion: 'v3.4.2-chn',
    localAccuracy: 89.4,
    trainingStatus: 'synced',
    lastRoundTimestamp: '25 mins ago',
    contributionWeight: 0.28,
    localEpochs: 30,
    activeFeaturesCount: 44,
    latencyMs: 86,
    privacyEpsilon: 0.88
  },
  {
    countryId: 'node-rus',
    countryName: 'Russia',
    flag: '🇷🇺',
    flagEmoji: '🇷🇺',
    dataVolumeRecords: 1950000,
    recordsTrained: 1950000,
    facilitiesCount: 820,
    modelVersion: 'v3.4.2-rus',
    localAccuracy: 84.1,
    trainingStatus: 'synced',
    lastRoundTimestamp: '34 mins ago',
    contributionWeight: 0.10,
    localEpochs: 18,
    activeFeaturesCount: 36,
    latencyMs: 145,
    privacyEpsilon: 0.88
  },
  {
    countryId: 'node-zaf',
    countryName: 'South Africa',
    flag: '🇿🇦',
    flagEmoji: '🇿🇦',
    dataVolumeRecords: 1280000,
    recordsTrained: 1280000,
    facilitiesCount: 540,
    modelVersion: 'v3.4.2-zaf',
    localAccuracy: 83.5,
    trainingStatus: 'synced',
    lastRoundTimestamp: '40 mins ago',
    contributionWeight: 0.06,
    localEpochs: 15,
    activeFeaturesCount: 34,
    latencyMs: 192,
    privacyEpsilon: 0.88
  }
];

export const INITIAL_FEDERATED_ROUNDS: FederatedTrainingRound[] = [
  {
    roundNumber: 1,
    globalAccuracy: 84.2,
    accuracyDelta: 0.0,
    aggregationStatus: 'completed',
    timestamp: '2 days ago',
    participants: ['India', 'Brazil', 'China', 'Russia', 'South Africa'],
    loss: 0.384,
    convergenceRate: 0.72,
    privacyBudgetEpsilon: 0.45,
    insights: 'Initial baseline multi-country parameter consensus established across 5 BRICS healthcare systems.'
  },
  {
    roundNumber: 2,
    globalAccuracy: 86.1,
    accuracyDelta: 1.9,
    aggregationStatus: 'completed',
    timestamp: 'Yesterday',
    participants: ['India', 'Brazil', 'China', 'Russia', 'South Africa'],
    loss: 0.292,
    convergenceRate: 0.84,
    privacyBudgetEpsilon: 0.65,
    insights: 'Cross-tropical epidemiological transfer learning improved dengue and malaria stock-out prediction sensitivity.'
  },
  {
    roundNumber: 3,
    globalAccuracy: 87.4,
    accuracyDelta: 1.3,
    aggregationStatus: 'completed',
    timestamp: '4 hours ago',
    participants: ['India', 'Brazil', 'China', 'Russia', 'South Africa'],
    loss: 0.241,
    convergenceRate: 0.91,
    privacyBudgetEpsilon: 0.88,
    insights: 'Differential privacy noise clipping tuned to epsilon=0.88 with 0% raw patient identifier exposure.'
  }
];
