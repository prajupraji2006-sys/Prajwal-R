import { PHC, RedistributionPlan, Coordinates } from '../types';

/**
 * Calculates geographical distance in kilometers using the Haversine formula
 */
export function calculateDistanceKm(coord1: Coordinates, coord2: Coordinates): number {
  const R = 6371; // Earth's radius in km
  const dLat = (coord2.lat - coord1.lat) * (Math.PI / 180);
  const dLng = (coord2.lng - coord1.lng) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(coord1.lat * (Math.PI / 180)) *
      Math.cos(coord2.lat * (Math.PI / 180)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Number(d.toFixed(1));
}

/**
 * Calculates estimated road delivery transit minutes (accounting for rural speed limits and dispatch prep)
 */
export function calculateDeliveryMinutes(distanceKm: number): number {
  const avgSpeedKmh = 35; // realistic rural health supply corridor average
  const transitMinutes = (distanceKm / avgSpeedKmh) * 60;
  const dispatchHandlingMinutes = 10;
  return Math.round(transitMinutes + dispatchHandlingMinutes);
}

export interface OptimizationScoreBreakdown {
  stockOutRiskWeight: number; // 30%
  emergencySeverityWeight: number; // 25%
  predictedDemandWeight: number; // 20%
  patientLoadWeight: number; // 15%
  sourceSafetyPenalty: number; // -20%
  distancePenalty: number; // -10%
  finalPriorityScore: number;
}

/**
 * Heuristic priority score calculation:
 * Priority Score = stock-out risk + emergency severity + predicted demand + patient load - source safety-stock risk - transport distance
 */
export function calculateRedistributionPriority(
  stockOutRiskPct: number,
  isEmergencyDistrict: boolean,
  predictedDemandSurgePct: number,
  destPatientLoadRatio: number,
  sourceSafetyBufferRemainingPct: number,
  distanceKm: number
): OptimizationScoreBreakdown {
  const stockOutScore = Math.min(100, Math.max(0, stockOutRiskPct)) * 0.30;
  const emergencyScore = (isEmergencyDistrict ? 100 : 30) * 0.25;
  const demandSurgeScore = Math.min(100, Math.max(0, predictedDemandSurgePct)) * 0.20;
  const patientLoadScore = Math.min(100, destPatientLoadRatio * 100) * 0.15;

  // Penalties
  // If source safety buffer remaining is low, penalty is high
  const safetyPenaltyRaw = Math.max(0, 100 - sourceSafetyBufferRemainingPct);
  const safetyPenalty = (safetyPenaltyRaw * 0.20);
  
  // Distance penalty (longer distance = higher penalty)
  const distPenaltyRaw = Math.min(100, distanceKm * 1.5);
  const distancePenalty = (distPenaltyRaw * 0.10);

  const rawTotal = stockOutScore + emergencyScore + demandSurgeScore + patientLoadScore - safetyPenalty - distancePenalty;
  const finalPriorityScore = Number(Math.min(99.4, Math.max(10, rawTotal)).toFixed(1));

  return {
    stockOutRiskWeight: Number(stockOutScore.toFixed(1)),
    emergencySeverityWeight: Number(emergencyScore.toFixed(1)),
    predictedDemandWeight: Number(demandSurgeScore.toFixed(1)),
    patientLoadWeight: Number(patientLoadScore.toFixed(1)),
    sourceSafetyPenalty: Number(safetyPenalty.toFixed(1)),
    distancePenalty: Number(distancePenalty.toFixed(1)),
    finalPriorityScore
  };
}

/**
 * Dynamic scan of all PHCs to discover potential redistribution pairs
 */
export function scanAndGenerateRedistributions(
  phcs: PHC[],
  emergencyActive: boolean,
  affectedDistricts: string[] = []
): RedistributionPlan[] {
  const plans: RedistributionPlan[] = [];

  // Identify shortage facilities and candidate donors
  phcs.forEach((destPhc) => {
    Object.values(destPhc.medicines).forEach((stock) => {
      if (stock.risk === 'critical' || stock.daysRemaining < 6 || (emergencyActive && stock.daysRemaining < 10)) {
        // Find best source PHC in same district or nearest adjacent district
        let bestSource: PHC | null = null;
        let lowestDistance = Infinity;

        phcs.forEach((candidateSource) => {
          if (candidateSource.id === destPhc.id) return;
          const candidateStock = candidateSource.medicines[stock.medicineId];
          if (!candidateStock) return;

          // Source must have generous surplus beyond safety stock
          const surplus = candidateStock.currentStock - candidateStock.safetyStock * 1.5;
          if (surplus > 150) {
            const dist = calculateDistanceKm(destPhc.coordinates, candidateSource.coordinates);
            // Prioritize same district first
            const districtBonus = candidateSource.district === destPhc.district ? 0 : 25;
            const effectiveDist = dist + districtBonus;

            if (effectiveDist < lowestDistance) {
              lowestDistance = effectiveDist;
              bestSource = candidateSource;
            }
          }
        });

        if (bestSource) {
          const source = bestSource as PHC;
          const sourceStock = source.medicines[stock.medicineId];
          const dist = calculateDistanceKm(destPhc.coordinates, source.coordinates);
          const transitMins = calculateDeliveryMinutes(dist);

          const needed = Math.min(
            Math.round(stock.dailyConsumption * 12),
            Math.round((sourceStock.currentStock - sourceStock.safetyStock * 1.2))
          );
          const transferQty = Math.max(50, Math.round(needed / 10) * 10);

          const isEmergency = emergencyActive && (affectedDistricts.includes(destPhc.district) || affectedDistricts.includes(source.district));
          const sourceSafetyAfter = sourceStock.currentStock - transferQty;
          const sourceBufferRemainingPct = Math.round((sourceSafetyAfter / Math.max(1, sourceStock.safetyStock)) * 100);

          const surgeRatio = ((destPhc.patientCountToday - destPhc.patientCountYesterday) / Math.max(1, destPhc.patientCountYesterday)) * 100;
          const patientRatio = destPhc.patientCountToday / 150;

          const scoring = calculateRedistributionPriority(
            stock.stockOutProbability,
            isEmergency,
            Math.max(20, surgeRatio),
            patientRatio,
            sourceBufferRemainingPct,
            dist
          );

          // Calculate post-transfer predicted risk
          const newDaysRemaining = (stock.currentStock + transferQty) / Math.max(1, stock.dailyConsumption);
          const riskAfter = Math.max(5, Math.round(100 - Math.min(95, newDaysRemaining * 10)));

          plans.push({
            id: `plan-${source.id.substring(4)}-${destPhc.id.substring(4)}-${stock.medicineId}`,
            sourcePhcId: source.id,
            sourcePhcName: source.name,
            sourceDistrict: source.district,
            destPhcId: destPhc.id,
            destPhcName: destPhc.name,
            destDistrict: destPhc.district,
            resourceType: 'medicine',
            resourceId: stock.medicineId,
            resourceName: stock.name,
            quantity: transferQty,
            unit: stock.unit,
            distanceKm: dist,
            estimatedDeliveryMinutes: transitMins,
            currentSourceStock: sourceStock.currentStock,
            destinationDemand: stock.predictedDemand7d,
            predictedShortage: Math.max(0, stock.safetyStock - stock.currentStock),
            riskBefore: stock.stockOutProbability,
            riskAfter,
            aiConfidence: Math.min(98, Math.max(85, Math.round(100 - dist * 0.3))),
            priorityScore: scoring.finalPriorityScore,
            reason: `Source retains ${sourceSafetyAfter} ${stock.unit} (${Math.round((sourceSafetyAfter / sourceStock.safetyStock) * 100)}% of safety threshold). Transfer extends destination buffer by +${((transferQty / stock.dailyConsumption)).toFixed(1)} days.`,
            status: 'pending',
            createdAt: 'Just now',
            sourceSafetyStockAfter: sourceSafetyAfter
          });
        }
      }
    });
  });

  // Sort descending by priority score
  return plans.sort((a, b) => b.priorityScore - a.priorityScore);
}
