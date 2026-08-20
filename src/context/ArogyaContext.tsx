import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  PHC,
  Alert,
  RedistributionPlan,
  FederatedNode,
  FederatedTrainingRound,
  EmergencyState,
  ActiveTab,
  CopilotMessage,
  RiskLevel,
  MedicineStock
} from '../types';
import {
  generateSeedPHCs,
  generateSeedAlerts,
  generateSeedRedistributions,
  FEDERATED_NODES_SEED,
  INITIAL_FEDERATED_ROUNDS,
  MEDICINE_CATALOG
} from '../data/seedData';
import { scanAndGenerateRedistributions } from '../utils/optimizationEngine';

interface ArogyaContextType {
  phcs: PHC[];
  selectedPhc: PHC | null;
  activeTab: ActiveTab;
  alerts: Alert[];
  redistributions: RedistributionPlan[];
  emergencyState: EmergencyState;
  federatedNodes: FederatedNode[];
  federatedRounds: FederatedTrainingRound[];
  isTrainingFederated: boolean;
  copilotMessages: CopilotMessage[];
  isCopilotLoading: boolean;
  selectedDistrict: string;
  selectedState: string;
  searchQuery: string;
  selectedMedicineId: string;
  stats: {
    totalPhcs: number;
    districtsCount: number;
    medicineHealthScore: number;
    criticalPhcsCount: number;
    warningPhcsCount: number;
    healthyPhcsCount: number;
    bedAvailabilityPct: number;
    totalAvailableBeds: number;
    totalOccupiedBeds: number;
    personnelAvailabilityPct: number;
    totalPatientLoad: number;
    activeAlertsCount: number;
    pendingRedistributionsCount: number;
  };
  setActiveTab: (tab: ActiveTab) => void;
  setSelectedPhcById: (id: string) => void;
  setSelectedDistrict: (district: string) => void;
  setSelectedState: (state: string) => void;
  setSearchQuery: (query: string) => void;
  setSelectedMedicineId: (id: string) => void;
  approveRedistribution: (planId: string) => void;
  rejectRedistribution: (planId: string) => void;
  dismissAlert: (alertId: string) => void;
  toggleEmergencyMode: () => Promise<void>;
  runFederatedTrainingRound: () => Promise<void>;
  sendCopilotMessage: (text: string) => Promise<void>;
  resetToBaseline: () => void;
}

const ArogyaContext = createContext<ArogyaContextType | null>(null);

export const ArogyaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [phcs, setPhcs] = useState<PHC[]>(() => generateSeedPHCs());
  const [selectedPhcId, setSelectedPhcId] = useState<string>('phc-mys-042');
  const [activeTab, setActiveTab] = useState<ActiveTab>('command_center');
  const [alerts, setAlerts] = useState<Alert[]>(() => generateSeedAlerts(generateSeedPHCs()));
  const [redistributions, setRedistributions] = useState<RedistributionPlan[]>(() => generateSeedRedistributions());
  const [federatedNodes, setFederatedNodes] = useState<FederatedNode[]>(FEDERATED_NODES_SEED);
  const [federatedRounds, setFederatedRounds] = useState<FederatedTrainingRound[]>(INITIAL_FEDERATED_ROUNDS);
  const [isTrainingFederated, setIsTrainingFederated] = useState<boolean>(false);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [selectedState, setSelectedState] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedMedicineId, setSelectedMedicineId] = useState<string>('med-amox');
  const [isCopilotLoading, setIsCopilotLoading] = useState<boolean>(false);

  const [emergencyState, setEmergencyState] = useState<EmergencyState>({
    active: false,
    type: 'dengue_outbreak',
    name: 'Dengue Outbreak & Vector-Borne Surge Protocol',
    description: 'Regional viral fever cluster in South Karnataka and North Tamil Nadu corridor with sharp platelet & hydration demand spikes.',
    affectedDistricts: ['Mysuru', 'Mandya', 'Hassan', 'Coimbatore'],
    affectedPhcsCount: 16,
    surgeMultiplier: 1.45,
    additionalBedsNeeded: 64,
    personnelShortageEstimate: 14,
    actionPlan: [
      'Redistribute 1,500 sachets of ORS and 800 bottles of IV Fluids to primary triage centers in high-risk zones.',
      'Reroute non-critical outpatient cases to adjacent secondary clinics to free 35% emergency bed capacity.',
      'Deploy rapid response nursing mobile units from low-stress northern districts on 7-day surge rotations.',
      'Activate cold-chain expedited logistics corridor between district central depots and rural sub-centers.',
      'Institute automated daily AI federated telemetry reporting at 06:00 and 18:00 hrs.'
    ]
  });

  const [copilotMessages, setCopilotMessages] = useState<CopilotMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'assistant',
      timestamp: 'Just now',
      text: 'Welcome to Arogya Copilot. I am continuously analyzing real-time healthcare telemetry across 50 PHCs in 15 districts.',
      finding: 'PHC Mysuru 042 has the highest current stock-out risk.',
      evidence: 'Amoxicillin is projected to fall below safety stock in four days (91% probability) with a 28% patient footfall increase.',
      risk: 'Critical stock-out within 96 hours without intervention.',
      recommendedAction: 'Approve recommended redistribution of 300 units from PHC Mysuru 038 (18.4 km away, 42 min delivery).',
      suggestedFollowUps: [
        'Which PHCs are at highest stock-out risk?',
        'Which medicines need redistribution today?',
        'Why is demand increasing in Mysuru?',
        'Give me today\'s top five actions.'
      ]
    }
  ]);

  const selectedPhc = useMemo(() => {
    return phcs.find((p) => p.id === selectedPhcId) || phcs[0] || null;
  }, [phcs, selectedPhcId]);

  const setSelectedPhcById = useCallback((id: string) => {
    setSelectedPhcId(id);
    setActiveTab('phc_detail');
  }, []);

  // Compute live system metrics
  const stats = useMemo(() => {
    const totalPhcs = phcs.length;
    const districtsSet = new Set(phcs.map((p) => p.district));
    const districtsCount = districtsSet.size;

    let totalMedScore = 0;
    let criticalCount = 0;
    let warningCount = 0;
    let healthyCount = 0;
    let totalBeds = 0;
    let totalOccupied = 0;
    let totalPatients = 0;
    let totalStaffPresent = 0;
    let totalStaffRequired = 0;

    phcs.forEach((p) => {
      totalMedScore += p.medicineHealthScore;
      if (p.riskLevel === 'critical') criticalCount++;
      else if (p.riskLevel === 'warning') warningCount++;
      else healthyCount++;

      totalBeds += p.bedCapacity.total;
      totalOccupied += p.bedCapacity.occupied;
      totalPatients += p.patientCountToday;

      totalStaffPresent +=
        p.workforce.doctors.present +
        p.workforce.nurses.present +
        p.workforce.pharmacists.present +
        p.workforce.labTechnicians.present;

      totalStaffRequired +=
        p.workforce.doctors.required +
        p.workforce.nurses.required +
        p.workforce.pharmacists.required +
        p.workforce.labTechnicians.required;
    });

    const medicineHealthScore = Number((totalMedScore / Math.max(1, totalPhcs)).toFixed(1));
    const totalAvailableBeds = Math.max(0, totalBeds - totalOccupied);
    const bedAvailabilityPct = Number(((totalAvailableBeds / Math.max(1, totalBeds)) * 100).toFixed(1));
    const personnelAvailabilityPct = Number(((totalStaffPresent / Math.max(1, totalStaffRequired)) * 100).toFixed(1));
    const activeAlertsCount = alerts.filter((a) => a.status === 'active').length;
    const pendingRedistributionsCount = redistributions.filter((r) => r.status === 'pending').length;

    return {
      totalPhcs,
      districtsCount,
      medicineHealthScore,
      criticalPhcsCount: criticalCount,
      warningPhcsCount: warningCount,
      healthyPhcsCount: healthyCount,
      bedAvailabilityPct,
      totalAvailableBeds,
      totalOccupiedBeds: totalOccupied,
      personnelAvailabilityPct,
      totalPatientLoad: totalPatients,
      activeAlertsCount,
      pendingRedistributionsCount
    };
  }, [phcs, alerts, redistributions]);

  // Approve a redistribution plan
  const approveRedistribution = useCallback((planId: string) => {
    const plan = redistributions.find((r) => r.id === planId);
    if (!plan || plan.status === 'approved') return;

    // Update plan status
    setRedistributions((prev) =>
      prev.map((p) =>
        p.id === planId
          ? { ...p, status: 'approved', riskBefore: p.riskBefore, riskAfter: p.riskAfter }
          : p
      )
    );

    // Update PHCs state deterministically
    setPhcs((prevPhcs) => {
      return prevPhcs.map((phc) => {
        // Destination PHC: receives transferred stock, risk drops, safety buffer restored
        if (phc.id === plan.destPhcId && plan.resourceType === 'medicine') {
          const medStock = phc.medicines[plan.resourceId];
          if (medStock) {
            const newStock = medStock.currentStock + plan.quantity;
            const newDays = Number((newStock / Math.max(1, medStock.dailyConsumption)).toFixed(1));
            const newStockOutProb = plan.riskAfter;
            const newRisk: RiskLevel = newStockOutProb > 70 ? 'critical' : newStockOutProb > 35 ? 'warning' : 'healthy';

            const updatedMedicines: Record<string, MedicineStock> = {
              ...phc.medicines,
              [plan.resourceId]: {
                ...medStock,
                currentStock: newStock,
                daysRemaining: newDays,
                stockOutProbability: newStockOutProb,
                risk: newRisk
              }
            };

            // Recalculate medicine health score
            const scores = Object.values(updatedMedicines).map((m) => 100 - m.stockOutProbability);
            const avgMedScore = Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1));
            const newPhcRisk: RiskLevel = Object.values(updatedMedicines).some((m) => m.risk === 'critical')
              ? 'critical'
              : Object.values(updatedMedicines).some((m) => m.risk === 'warning')
              ? 'warning'
              : 'healthy';

            return {
              ...phc,
              medicines: updatedMedicines,
              medicineHealthScore: avgMedScore,
              aiHealthScore: Math.min(96, phc.aiHealthScore + 35),
              riskLevel: newPhcRisk,
              activeSurgeNotice: undefined
            };
          }
        }

        // Source PHC: deducts transferred stock, still stays healthy
        if (phc.id === plan.sourcePhcId && plan.resourceType === 'medicine') {
          const medStock = phc.medicines[plan.resourceId];
          if (medStock) {
            const newStock = Math.max(medStock.safetyStock, medStock.currentStock - plan.quantity);
            const newDays = Number((newStock / Math.max(1, medStock.dailyConsumption)).toFixed(1));

            return {
              ...phc,
              medicines: {
                ...phc.medicines,
                [plan.resourceId]: {
                  ...medStock,
                  currentStock: newStock,
                  daysRemaining: newDays
                }
              }
            };
          }
        }

        return phc;
      });
    });

    // Mark corresponding alerts as resolved
    setAlerts((prev) =>
      prev.map((alert) => {
        if (
          alert.phcId === plan.destPhcId &&
          (alert.relatedMedicineId === plan.resourceId || alert.redistributionId === planId)
        ) {
          return {
            ...alert,
            status: 'resolved',
            problem: `${alert.problem} [RESOLVED: ${plan.quantity} ${plan.unit} redistributed from ${plan.sourcePhcName}]`
          };
        }
        return alert;
      })
    );
  }, [redistributions]);

  const rejectRedistribution = useCallback((planId: string) => {
    setRedistributions((prev) =>
      prev.map((p) => (p.id === planId ? { ...p, status: 'rejected' } : p))
    );
  }, []);

  const dismissAlert = useCallback((alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: 'dismissed' } : a))
    );
  }, []);

  // Emergency Mode toggle with dynamic AI plan synthesis
  const toggleEmergencyMode = useCallback(async () => {
    const nextActive = !emergencyState.active;

    if (nextActive) {
      // Activate Emergency: increase patient footfall by 45%, accelerate consumption of fever/ORS/IV meds
      setPhcs((prev) =>
        prev.map((phc) => {
          const isAffected = emergencyState.affectedDistricts.includes(phc.district);
          if (!isAffected) return phc;

          const newPatientCount = Math.round(phc.patientCountToday * 1.45);
          const newOccupiedBeds = Math.min(phc.bedCapacity.total, Math.round(phc.bedCapacity.occupied * 1.35));

          const updatedMeds = { ...phc.medicines };
          // Accelerate critical meds
          ['med-para', 'med-ors', 'med-ivf', 'med-amox', 'med-mal'].forEach((medKey) => {
            if (updatedMeds[medKey]) {
              const item = updatedMeds[medKey];
              const surgeUse = Math.round(item.dailyConsumption * 1.8);
              const days = Number((item.currentStock / Math.max(1, surgeUse)).toFixed(1));
              const prob = days < 5 ? 94 : days < 8 ? 78 : 35;
              const medRisk: RiskLevel = prob > 70 ? 'critical' : prob > 40 ? 'warning' : 'healthy';
              updatedMeds[medKey] = {
                ...item,
                dailyConsumption: surgeUse,
                daysRemaining: days,
                stockOutProbability: prob,
                risk: medRisk
              };
            }
          });

          return {
            ...phc,
            patientCountToday: newPatientCount,
            bedCapacity: {
              ...phc.bedCapacity,
              occupied: newOccupiedBeds,
              available: Math.max(0, phc.bedCapacity.total - newOccupiedBeds),
              occupancyRate: Number(((newOccupiedBeds / phc.bedCapacity.total) * 100).toFixed(1))
            },
            medicines: updatedMeds,
            riskLevel: 'critical',
            activeSurgeNotice: '🚨 DENGUE OUTBREAK: Patient triage surge +45%, rapid fluid & antipyretic depletion.'
          };
        })
      );

      // Add emergency alerts
      const emergencyAlert: Alert = {
        id: `alert-emg-${Date.now()}`,
        phcId: 'phc-mys-042',
        phcName: 'South Healthcare Corridor (Mysuru, Mandya, Hassan)',
        district: 'Mysuru',
        state: 'Karnataka',
        category: 'emergency',
        severity: 'CRITICAL',
        problem: 'Dengue Outbreak Protocol Active: 4 districts impacted with +45% patient volume surge.',
        prediction: 'Estimated 64 additional acute care beds and 2,500 IV fluid bottles required within 48 hours.',
        probability: 95,
        expectedTime: 'Immediate (Active Response)',
        rootCause: 'Vector-borne transmission cluster following unseasonal rainfall across southern agrarian belt.',
        recommendedAction: 'Execute emergency resource redistribution protocol, deploy mobile nurse triage units.',
        timestamp: 'Just now',
        status: 'active'
      };

      setAlerts((prev) => [emergencyAlert, ...prev]);

      // Call AI endpoint to synthesize action plan
      try {
        const response = await fetch('/api/ai/emergency-plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            emergencyType: emergencyState.name,
            affectedDistricts: emergencyState.affectedDistricts,
            surgeMultiplier: emergencyState.surgeMultiplier
          })
        });
        const data = await response.json();
        if (data.actionPlan) {
          setEmergencyState((prev) => ({
            ...prev,
            active: true,
            startedAt: 'Active for 12 mins',
            actionPlan: data.actionPlan
          }));
        }
      } catch {
        setEmergencyState((prev) => ({ ...prev, active: true, startedAt: 'Active for 12 mins' }));
      }
    } else {
      // Deactivate Emergency Mode and reset baseline
      setPhcs(generateSeedPHCs());
      setAlerts(generateSeedAlerts(generateSeedPHCs()));
      setRedistributions(generateSeedRedistributions());
      setEmergencyState((prev) => ({ ...prev, active: false, startedAt: undefined }));
    }
  }, [emergencyState]);

  // Run a federated training round
  const runFederatedTrainingRound = useCallback(async () => {
    if (isTrainingFederated) return;
    setIsTrainingFederated(true);

    // Step 1: Set nodes to 'training'
    setFederatedNodes((prev) =>
      prev.map((node) => ({ ...node, trainingStatus: 'training' }))
    );

    await new Promise((r) => setTimeout(r, 1200));

    // Step 2: Set nodes to 'uploading_weights'
    setFederatedNodes((prev) =>
      prev.map((node) => ({ ...node, trainingStatus: 'uploading_weights' }))
    );

    await new Promise((r) => setTimeout(r, 1200));

    // Step 3: Complete aggregation and improve accuracy
    const prevRound = federatedRounds[federatedRounds.length - 1];
    const newRoundNumber = (prevRound?.roundNumber || 3) + 1;
    const accuracyGain = Number((0.8 + Math.random() * 0.9).toFixed(1));
    const newGlobalAccuracy = Number(Math.min(96.5, (prevRound?.globalAccuracy || 87.4) + accuracyGain).toFixed(1));
    const newLoss = Number(Math.max(0.12, (prevRound?.loss || 0.241) - 0.038).toFixed(3));
    const newEpsilon = Number(((prevRound?.privacyBudgetEpsilon || 0.88) + 0.12).toFixed(2));

    const newRound: FederatedTrainingRound = {
      roundNumber: newRoundNumber,
      globalAccuracy: newGlobalAccuracy,
      accuracyDelta: accuracyGain,
      aggregationStatus: 'completed',
      timestamp: 'Just now',
      participants: ['India', 'Brazil', 'China', 'Russia', 'South Africa'],
      loss: newLoss,
      convergenceRate: 0.94,
      privacyBudgetEpsilon: newEpsilon,
      insights: `Round ${newRoundNumber}: FedAvg parameter aggregation completed across 5 sovereign nodes. Demand prediction sensitivity improved by +${accuracyGain}% with zero raw patient data transmission.`
    };

    setFederatedRounds((prev) => [...prev, newRound]);
    setFederatedNodes((prev) =>
      prev.map((node) => ({
        ...node,
        trainingStatus: 'synced',
        modelVersion: `v3.4.${newRoundNumber}-${node.countryId.substring(5)}`,
        localAccuracy: Number(Math.min(97.2, node.localAccuracy + accuracyGain * 0.9).toFixed(1)),
        lastRoundTimestamp: 'Just now',
        localEpochs: node.localEpochs + 5
      }))
    );

    setIsTrainingFederated(false);
  }, [isTrainingFederated, federatedRounds]);

  // Send message to Arogya Copilot
  const sendCopilotMessage = useCallback(async (userText: string) => {
    if (!userText.trim() || isCopilotLoading) return;

    const userMsg: CopilotMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      timestamp: 'Just now',
      text: userText
    };

    setCopilotMessages((prev) => [...prev, userMsg]);
    setIsCopilotLoading(true);

    try {
      const response = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: userText,
          phcSummary: {
            total: stats.totalPhcs,
            critical: stats.criticalPhcsCount,
            medicineHealth: stats.medicineHealthScore
          },
          activeAlerts: stats.activeAlertsCount,
          redistributionCount: stats.pendingRedistributionsCount,
          emergencyMode: emergencyState.active
        })
      });

      const data = await response.json();
      const assistantMsg: CopilotMessage = {
        id: `msg-ai-${Date.now()}`,
        sender: 'assistant',
        timestamp: 'Just now',
        text: data.text || 'Telemetry assessment completed.',
        finding: data.finding,
        evidence: data.evidence,
        risk: data.risk,
        recommendedAction: data.recommendedAction,
        suggestedFollowUps: data.suggestedFollowUps
      };

      setCopilotMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const fallbackMsg: CopilotMessage = {
        id: `msg-ai-${Date.now()}`,
        sender: 'assistant',
        timestamp: 'Just now',
        text: 'PHC Mysuru 042 presents the most immediate stock-out vulnerability across the network.',
        finding: 'Amoxicillin is projected to reach complete stock-out within four days.',
        evidence: '260 strips remaining with 65 strips/day consumption and a +28% patient surge.',
        risk: '91% probability of medicine stockout without replenishment.',
        recommendedAction: 'Approve 300 units transfer from PHC Mysuru 038 (18.4 km away).',
        suggestedFollowUps: [
          'Which medicines need redistribution today?',
          'Why is demand increasing in Mysuru?',
          'Give me today\'s top five actions.'
        ]
      };
      setCopilotMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsCopilotLoading(false);
    }
  }, [isCopilotLoading, stats, emergencyState]);

  const resetToBaseline = useCallback(() => {
    setPhcs(generateSeedPHCs());
    setAlerts(generateSeedAlerts(generateSeedPHCs()));
    setRedistributions(generateSeedRedistributions());
    setFederatedNodes(FEDERATED_NODES_SEED);
    setFederatedRounds(INITIAL_FEDERATED_ROUNDS);
    setEmergencyState({
      active: false,
      type: 'dengue_outbreak',
      name: 'Dengue Outbreak & Vector-Borne Surge Protocol',
      description: 'Regional viral fever cluster in South Karnataka and North Tamil Nadu corridor with sharp platelet & hydration demand spikes.',
      affectedDistricts: ['Mysuru', 'Mandya', 'Hassan', 'Coimbatore'],
      affectedPhcsCount: 16,
      surgeMultiplier: 1.45,
      additionalBedsNeeded: 64,
      personnelShortageEstimate: 14,
      actionPlan: [
        'Redistribute 1,500 sachets of ORS and 800 bottles of IV Fluids to primary triage centers in high-risk zones.',
        'Reroute non-critical outpatient cases to adjacent secondary clinics to free 35% emergency bed capacity.',
        'Deploy rapid response nursing mobile units from low-stress northern districts on 7-day surge rotations.',
        'Activate cold-chain expedited logistics corridor between district central depots and rural sub-centers.',
        'Institute automated daily AI federated telemetry reporting at 06:00 and 18:00 hrs.'
      ]
    });
  }, []);

  return (
    <ArogyaContext.Provider
      value={{
        phcs,
        selectedPhc,
        activeTab,
        alerts,
        redistributions,
        emergencyState,
        federatedNodes,
        federatedRounds,
        isTrainingFederated,
        copilotMessages,
        isCopilotLoading,
        selectedDistrict,
        selectedState,
        searchQuery,
        selectedMedicineId,
        stats,
        setActiveTab,
        setSelectedPhcById,
        setSelectedDistrict,
        setSelectedState,
        setSearchQuery,
        setSelectedMedicineId,
        approveRedistribution,
        rejectRedistribution,
        dismissAlert,
        toggleEmergencyMode,
        runFederatedTrainingRound,
        sendCopilotMessage,
        resetToBaseline
      }}
    >
      {children}
    </ArogyaContext.Provider>
  );
};

export function useArogya() {
  const ctx = useContext(ArogyaContext);
  if (!ctx) throw new Error('useArogya must be used within ArogyaProvider');
  return ctx;
}
