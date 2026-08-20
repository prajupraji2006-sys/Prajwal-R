import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI, GenerateVideosOperation } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Initialize Google GenAI client securely on server-side
const apiKey = process.env.GEMINI_API_KEY || '';
let genAi: GoogleGenAI | null = null;
if (apiKey) {
  genAi = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

/**
 * Robust helper to call Gemini with retry, exponential backoff, and model fallback
 * to gracefully handle 503 (high demand) or 429 rate limit spikes.
 */
async function generateGeminiContentWithRetry(options: {
  contents: string | any[];
  systemInstruction?: string;
  responseMimeType?: string;
  temperature?: number;
  models?: string[];
}): Promise<{ text: string; modelUsed: string } | null> {
  if (!genAi || !apiKey) return null;

  const candidateModels = options.models || [
    'gemini-3.7-flash',
    'gemini-flash-latest',
    'gemini-3.1-flash-lite'
  ];

  for (const modelName of candidateModels) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const config: any = {};
        if (options.systemInstruction) config.systemInstruction = options.systemInstruction;
        if (options.responseMimeType) config.responseMimeType = options.responseMimeType;
        if (typeof options.temperature === 'number') config.temperature = options.temperature;

        const response = await genAi.models.generateContent({
          model: modelName,
          contents: options.contents,
          config: Object.keys(config).length > 0 ? config : undefined
        });

        const text = response.text?.trim();
        if (text) {
          return { text, modelUsed: modelName };
        }
      } catch (err: any) {
        const errMsg = err?.message || String(err);
        const isTransient =
          errMsg.includes('503') ||
          errMsg.includes('UNAVAILABLE') ||
          errMsg.includes('high demand') ||
          errMsg.includes('429') ||
          errMsg.includes('RESOURCE_EXHAUSTED') ||
          errMsg.includes('spikes in demand');

        if (isTransient) {
          console.warn(`[Gemini API] Transient 503/429 condition (${modelName} attempt ${attempt}): Spikes in demand. Retrying...`);
          await new Promise((resolve) => setTimeout(resolve, attempt * 600));
        } else {
          console.warn(`[Gemini API] Request failed with ${modelName}:`, errMsg);
          break; // Move to next fallback model
        }
      }
    }
  }

  return null;
}

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'ArogyaGrid AI Server',
    geminiConfigured: Boolean(apiKey),
    timestamp: new Date().toISOString()
  });
});

// 2. AI Situation Summary Endpoint
app.post('/api/ai/situation-summary', async (req, res) => {
  try {
    const { stats, criticalPhcs, emergencyMode } = req.body;

    const fallbackSummary = emergencyMode
      ? `🚨 EMERGENCY ALERT ACTIVE: Dengue surge impacting ${stats?.affectedDistrictsCount || 4} districts with a ${stats?.surgeMultiplier || 1.45}x multiplier on fever triage. Seven primary facilities report imminent Amoxicillin & IV Fluid depletion. Immediate cross-district redistribution and rapid cot activation are recommended.`
      : `Healthcare conditions are currently stable across ${stats?.stablePct || 82}% of monitored PHCs. ${stats?.criticalCount || 7} PHCs show elevated stock-out risk, primarily driven by seasonal upper-respiratory footfall (+22%). Three districts (Mysuru, Pune, Coimbatore) are approaching bed capacity limits.`;

    const prompt = `You are the ArogyaGrid AI National Chief Medical Intelligence Officer.
Based on the following simulated national healthcare metrics:
- Total PHCs monitored: ${stats?.totalPhcs || 50}
- Critical Stockout PHCs: ${stats?.criticalCount || 7}
- Overall Medicine Health Score: ${stats?.medicineHealth || '94.2%'}
- Bed Occupancy: ${stats?.bedOccupancy || '71.8%'}
- Emergency Mode: ${emergencyMode ? 'ACTIVE (Dengue Outbreak in South Corridor)' : 'STANDBY (Normal Operations)'}
- Key Critical Facilities: ${criticalPhcs?.join(', ') || 'PHC Mysuru 042, PHC Pune 031, PHC Coimbatore 037'}

Generate a concise, high-impact 2-3 sentence executive situation summary for the national dashboard. Be objective, authoritative, and mention specific operational risk vectors. Return raw text only without bullet points.`;

    const result = await generateGeminiContentWithRetry({
      contents: prompt,
      temperature: 0.3,
      systemInstruction: 'You are a healthcare analytics AI command center intelligence officer.'
    });

    if (result?.text) {
      return res.json({ summary: result.text, source: result.modelUsed });
    }

    return res.json({ summary: fallbackSummary, source: 'ai-heuristic-engine' });
  } catch (err: any) {
    console.warn('Situation summary fallback activated');
    res.json({
      summary: `Healthcare conditions are currently stable across 82% of monitored PHCs. Seven PHCs show elevated stock-out risk, primarily driven by increased patient footfall. Three districts are approaching high bed utilisation.`,
      source: 'fallback'
    });
  }
});

// 3. AI Demand & Stockout Root Cause Reasoning
app.post('/api/ai/forecast-explanation', async (req, res) => {
  try {
    const { phcName, medicineName, currentStock, daysRemaining, footfallSurgePct, district, horizonDays, surgeMultiplier } = req.body;

    const surgePct = footfallSurgePct || (surgeMultiplier ? Math.round((surgeMultiplier - 1) * 100) : 28);
    const targetDistrict = district || 'Mysuru';

    const fallbackData = {
      primaryDrivers: [
        `Seasonal monsoon transition and viral fever clusters in ${targetDistrict} driving +${surgePct}% outpatient footfall.`,
        `Sub-center referrals clustering into taluk-level Primary Health Centres due to local stock depletion.`,
        `Upstream supply chain replenishment latency (6-day depot transit) impacting buffer stocks.`
      ],
      riskAssessment: `Without cross-facility redistribution, vulnerable PHCs in ${targetDistrict} will reach critical threshold on Amoxicillin and IV Fluids within ${daysRemaining || 4} days.`,
      mitigationStrategy: 'Execute automated donor transfers from northern surplus hubs and activate secondary observation cots.',
      explanation: `Demand for ${medicineName || 'essential antibiotics and IV fluids'} is projected to increase by ${surgePct}% in ${targetDistrict}, compounded by seasonal fever patterns and upstream depot delays.`
    };

    const prompt = `Explain why healthcare demand and medicine consumption are surging in ${targetDistrict} (${phcName || 'district facilities'}).
Key Data:
- Target District: ${targetDistrict}
- Medicine Focus: ${medicineName || 'Amoxicillin & IV Fluids'}
- Forecast Horizon: ${horizonDays || 14} days
- Patient Inflow Surge: +${surgePct}%

Respond strictly in JSON format with keys:
{
  "primaryDrivers": ["string", "string", "string"],
  "riskAssessment": "string",
  "mitigationStrategy": "string",
  "explanation": "string"
}`;

    const result = await generateGeminiContentWithRetry({
      contents: prompt,
      responseMimeType: 'application/json',
      temperature: 0.3
    });

    if (result?.text) {
      try {
        const parsed = JSON.parse(result.text);
        if (parsed.primaryDrivers && Array.isArray(parsed.primaryDrivers)) {
          return res.json({ ...parsed, source: result.modelUsed });
        }
      } catch {
        // use fallback if parse error
      }
    }

    res.json({ ...fallbackData, source: 'ai-heuristic-engine' });
  } catch (err) {
    res.json({
      primaryDrivers: [
        'Seasonal epidemiological transition contributing to elevated outpatient consultations.',
        'Patient footfall surge impacting primary triage centers.',
        'Distribution transit latency between regional store and rural PHCs.'
      ],
      riskAssessment: 'Critical stock-out projected within 96 hours without inter-facility redistribution.',
      mitigationStrategy: 'Approve pending redistribution transfers and allocate surge cots.',
      explanation: 'Demand is projected to increase because patient footfall has increased by 28% and seasonal disease activity is elevated in the district.',
      source: 'fallback'
    });
  }
});

// 4. AI Emergency Action Plan
app.post('/api/ai/emergency-plan', async (req, res) => {
  try {
    const { emergencyType, affectedDistricts, surgeMultiplier } = req.body;

    const defaultPlan = [
      'Redistribute 1,500 sachets of ORS and 800 bottles of IV Fluids to primary triage centers in high-risk zones.',
      'Reroute non-critical outpatient cases to adjacent secondary clinics to free 35% emergency bed capacity.',
      'Deploy rapid response nursing mobile units from low-stress northern districts on 7-day surge rotations.',
      'Activate cold-chain expedited logistics corridor between district central depots and rural sub-centers.',
      'Institute automated daily AI federated telemetry reporting at 06:00 and 18:00 hrs.'
    ];

    const prompt = `Generate a 5-step prioritized tactical emergency action plan for a national healthcare command center responding to:
Emergency: ${emergencyType || 'Dengue Outbreak & Vector-Borne Surge'}
Affected Districts: ${affectedDistricts?.join(', ') || 'Mysuru, Mandya, Hassan, Coimbatore'}
Surge Multiplier: ${surgeMultiplier || '1.45x'}

Return exactly a JSON array of 5 concise, actionable string directives.`;

    const result = await generateGeminiContentWithRetry({
      contents: prompt,
      responseMimeType: 'application/json',
      temperature: 0.3
    });

    if (result?.text) {
      try {
        const parsed = JSON.parse(result.text);
        if (Array.isArray(parsed) && parsed.length >= 3) {
          return res.json({ actionPlan: parsed, source: result.modelUsed });
        }
      } catch {
        // use defaultPlan
      }
    }

    res.json({ actionPlan: defaultPlan, source: 'ai-heuristic-engine' });
  } catch (err) {
    res.json({
      actionPlan: [
        'Redistribute 1,200 units of essential antipyretics and IV fluids to District Mysuru and Mandya.',
        'Activate 25 emergency surge cots across high-occupancy PHCs.',
        'Temporarily reassign available clinical workforce from low-utilisation facilities.',
        'Pre-position rapid diagnostic kits at frontline sub-centers.',
        'Trigger priority restocking orders at State Central Medical Stores.'
      ],
      source: 'fallback'
    });
  }
});

// 5. Arogya Copilot Conversational Assistant
app.post('/api/ai/copilot', async (req, res) => {
  try {
    const { query, phcSummary, activeAlerts, redistributionCount, emergencyMode } = req.body;

    const fallbackAnswers: Record<string, any> = {
      default: {
        text: 'Arogya Copilot has analyzed national network telemetry across 50 PHCs and 15 districts.',
        finding: 'PHC Mysuru 042 is at the highest immediate stock-out risk with only 4 days of Amoxicillin remaining.',
        evidence: 'Patient footfall increased +28% due to seasonal respiratory infections while local stock is at 260 strips against 450 safety threshold.',
        risk: 'Critical stock depletion within 96 hours with 91% predictive confidence.',
        recommendedAction: 'Approve recommended redistribution of 300 units from PHC Mysuru 038 (18.4 km, 42 min transit).',
        suggestedFollowUps: [
          'Which medicines need redistribution today?',
          'Why is demand increasing in Mysuru?',
          'Which district has the highest bed utilisation?',
          'Give me today\'s top five actions.'
        ]
      }
    };

    const q = (query || '').toLowerCase();
    let resData = { ...fallbackAnswers.default };

    if (q.includes('top five') || q.includes('5 action') || q.includes('action plan')) {
      resData = {
        text: 'Executive Action Plan for National Command Center based on real-time risk triage:',
        finding: 'Immediate action required across medicine redistribution, bed triage, and workforce balance.',
        evidence: '7 critical alerts active; 4 high-priority redistribution transfers pending approval; 3 facilities at >90% bed occupancy.',
        risk: 'Without intervention, 3 PHCs will experience stockouts within 96 hours and 2 PHCs will reach 100% bed saturation.',
        recommendedAction: '1. Approve 300 units Amoxicillin transfer (Mysuru 038 → 042)\n2. Dispatch 120 bottles IV Fluid (Mysuru 038 → 042)\n3. Reassign 2 staff nurses to PHC Pune 031\n4. Divert stable observation admissions to PHC Mandya 012\n5. Run evening Federated AI training round across BRICS nodes.',
        suggestedFollowUps: [
          'Simulate Amoxicillin transfer',
          'Check Mysuru bed capacity forecast',
          'Activate Emergency Mode'
        ]
      };
    } else if (q.includes('highest') && (q.includes('stock') || q.includes('risk') || q.includes('phc'))) {
      resData = {
        text: 'PHC Mysuru 042 (Nanjangud North) presents the highest imminent stock-out vulnerability in the national network.',
        finding: 'Amoxicillin 500mg has reached critical status with 4 days of cover remaining.',
        evidence: 'Current inventory is 260 strips (minimum safety buffer is 450). Outpatient volume surged +28% in the past 7 days.',
        risk: '91% stock-out probability by Day 4 if no replenishment occurs.',
        recommendedAction: 'Execute transfer of 300 strips from PHC Mysuru 038 (surplus: 2,800 units, 18.4 km away).',
        suggestedFollowUps: [
          'Show Amoxicillin 30-day demand forecast',
          'View PHC Mysuru 042 full dossier',
          'Where is the nearest IV Fluids surplus?'
        ]
      };
    } else if (q.includes('bed') || q.includes('capacity') || q.includes('occupancy')) {
      resData = {
        text: 'Bed capacity analysis across 15 monitored districts indicates peak pressure in District Mysuru and District Pune.',
        finding: 'District Mysuru overall bed utilisation is 84.6%, with PHC Mysuru 042 at 91.7% and ICU beds at 100% saturation.',
        evidence: 'Pediatric fever admissions surged 34% over the weekend. 22 of 24 beds occupied.',
        risk: 'Facility will reach triage overflow capacity within 36 hours.',
        recommendedAction: 'Activate 6 overflow transit cots and reroute non-critical observation admissions to PHC Mysuru 038 (45% occupancy).',
        suggestedFollowUps: [
          'Show bed occupancy forecast for next 14 days',
          'Which PHCs have available ICU beds?',
          'What is the workforce availability in Mysuru?'
        ]
      };
    } else if (q.includes('workforce') || q.includes('doctor') || q.includes('nurse')) {
      resData = {
        text: 'National workforce intelligence shows 88.4% overall clinical attendance, with localized shortages.',
        finding: 'PHC Pune 031 is operating with a 33% nursing staff shortfall against required patient ratios.',
        evidence: '2 of 6 sanctioned nurses are deployed on emergency immunisation outreach while daily patient load rose to 150.',
        risk: 'Average outpatient consultation wait times projected to exceed 3.5 hours.',
        recommendedAction: 'Temporarily reassign 2 staff nurses from PHC Pune 034 (42% bed occupancy) on a 7-day rotation.',
        suggestedFollowUps: [
          'View Workforce dashboard',
          'Check doctor availability across Karnataka',
          'Simulate workforce redistribution'
        ]
      };
    } else if (q.includes('why') || q.includes('mysuru') || q.includes('demand')) {
      resData = {
        text: 'Root cause analysis for demand surge in District Mysuru:',
        finding: 'Compounded surge from seasonal respiratory viral infections and delayed supply truck from regional depot.',
        evidence: 'Average daily consultations rose from 140 to 184 (+28%). Antibiotic and antipyretic consumption doubled.',
        risk: 'Safety stock buffers eroded from 14 days down to 4 days.',
        recommendedAction: 'Redistribute 300 Amoxicillin and 120 IV Fluids from neighbouring PHC Mysuru 038.',
        suggestedFollowUps: [
          'Approve redistribution',
          'Simulate +30% additional footfall surge',
          'Check national medicine health score'
        ]
      };
    }

    // Attempt Gemini call with full context
    const systemPrompt = `You are Arogya Copilot, the AI conversational assistant for ArogyaGrid AI — a national healthcare resource command center for developing nations.
The user will ask questions about PHC telemetry, medicine stock-out risks, bed capacity, workforce, demand forecasts, and redistribution recommendations.

Respond strictly in JSON format with the following keys:
{
  "text": "A concise, natural language opening overview answering the query directly",
  "finding": "Key analytical finding (1 sentence)",
  "evidence": "Concrete metrics and data supporting the finding (numbers, percentages, PHC names)",
  "risk": "Quantified risk description (probability, timeframe)",
  "recommendedAction": "Clear, actionable operational recommendation",
  "suggestedFollowUps": ["Question 1", "Question 2", "Question 3"]
}

Context:
- 50 PHCs monitored across 15 districts (Karnataka, Maharashtra, Tamil Nadu, Kerala, Telangana)
- Critical facility: PHC Mysuru 042 (Nanjangud North) - Amoxicillin stockout risk 91%, only 4 days remaining, patient surge +28%, bed occupancy 91.7%
- Healthy donor facility: PHC Mysuru 038 (T. Narasipura East) - 2,800 units Amoxicillin, 18.4 km away
- Active Emergency Mode: ${emergencyMode ? 'ACTIVE' : 'INACTIVE'}
- Total active alerts: ${activeAlerts || 7}
- Pending redistributions: ${redistributionCount || 4}`;

    const result = await generateGeminiContentWithRetry({
      contents: query,
      systemInstruction: systemPrompt,
      responseMimeType: 'application/json',
      temperature: 0.3
    });

    if (result?.text) {
      try {
        const parsed = JSON.parse(result.text);
        return res.json({
          text: parsed.text || resData.text,
          finding: parsed.finding || resData.finding,
          evidence: parsed.evidence || resData.evidence,
          risk: parsed.risk || resData.risk,
          recommendedAction: parsed.recommendedAction || resData.recommendedAction,
          suggestedFollowUps: parsed.suggestedFollowUps || resData.suggestedFollowUps,
          source: result.modelUsed
        });
      } catch {
        // use resData
      }
    }

    return res.json({ ...resData, source: 'ai-heuristic-engine' });
  } catch (err: any) {
    console.warn('Copilot fallback activated');
    res.json({
      text: 'PHC Mysuru 042 has the highest current stock-out risk.',
      finding: 'Amoxicillin 500mg is projected to fall below safety stock in four days.',
      evidence: 'Current inventory is 260 strips with daily consumption of 65 strips and a 28% patient surge.',
      risk: '91% probability of complete stock-out within 96 hours.',
      recommendedAction: 'Transfer 300 units of Amoxicillin from PHC Mysuru 038 (18.4 km, 42 min transit).',
      suggestedFollowUps: [
        'Which medicines need redistribution today?',
        'Why is demand increasing in Mysuru?',
        'Give me today\'s top five actions.'
      ],
      source: 'fallback'
    });
  }
});

// 6. Google Maps Grounding Endpoint (Real-world GIS, Route Optimization & Healthcare Infrastructure)
app.post('/api/ai/maps-grounding', async (req, res) => {
  try {
    const { origin, destination, locationQuery, facilityType, purpose } = req.body;

    if (!genAi || !apiKey) {
      return res.json({
        analysis: `Maps Grounding (Heuristic): Route from ${origin || 'Source PHC'} to ${destination || 'Destination PHC'} spans approximately 18.5 km along state highway corridors with an estimated ambulance/drone transit time of 38-45 minutes under current road conditions. Key regional trauma hubs and district warehouses are accessible along this transit route.`,
        groundingMetadata: {
          searchQueries: [`Healthcare facilities near ${destination || origin || 'Mysuru'}`],
          verifiedLocations: [origin || 'PHC Hub A', destination || 'PHC Hub B']
        },
        source: 'ai-heuristic-engine'
      });
    }

    const prompt = locationQuery
      ? `Provide verified geographic and healthcare infrastructure details for: "${locationQuery}". Identify nearby primary health centres, community health centres, district hospitals, blood storage units, and road access conditions in India.`
      : `Provide real-world geographic routing and transport logistics assessment from "${origin || 'PHC Mysuru 038, Karnataka'}" to "${destination || 'PHC Mysuru 042, Karnataka'}" for medical supplies redistribution. Detail estimated transit duration, key highway corridors, terrain/monsoon transit risks, and secondary healthcare facilities along the route.`;

    try {
      const response = await genAi.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          tools: [{ googleMaps: {} }],
          systemInstruction: 'You are an expert GIS and healthcare logistics specialist for the National Health Mission and ArogyaGrid AI command center. Provide authoritative, concise geographic and routing insights grounded in Google Maps data.'
        }
      });

      const text = response.text?.trim() || '';
      const groundingChunks = (response.candidates?.[0] as any)?.groundingMetadata?.groundingChunks || [];
      const webSearchQueries = (response.candidates?.[0] as any)?.groundingMetadata?.webSearchQueries || [];

      return res.json({
        analysis: text || 'Maps grounding analysis generated successfully.',
        groundingMetadata: {
          chunks: groundingChunks,
          searchQueries: webSearchQueries,
          verifiedLocations: [origin, destination].filter(Boolean)
        },
        source: 'gemini-2.5-flash (Google Maps Grounded)'
      });
    } catch (err: any) {
      console.warn('[Maps Grounding] Maps tool call fallback:', err?.message || err);
      // Fallback with standard flash model
      const fallbackRes = await generateGeminiContentWithRetry({
        contents: prompt,
        systemInstruction: 'You are a healthcare logistics specialist providing realistic road transit and GIS routing assessments.'
      });

      return res.json({
        analysis: fallbackRes?.text || `Transit corridor between ${origin || 'Source'} and ${destination || 'Destination'}: Estimated distance is 18.4 km via SH-17 / NH-766 with an average transit time of 42 minutes. Regional storage depot and taluk hospital are situated within a 12 km radius.`,
        groundingMetadata: {
          searchQueries: [`Transit route from ${origin} to ${destination}`]
        },
        source: fallbackRes?.modelUsed || 'ai-heuristic-engine'
      });
    }
  } catch (error: any) {
    console.error('Maps grounding error:', error);
    res.status(500).json({ error: error.message || 'Failed to perform maps grounding' });
  }
});

// 7. Google Search Grounding Endpoint (Live Disease Outbreaks, Epidemics & NHM Bulletins)
app.post('/api/ai/search-grounding', async (req, res) => {
  try {
    const { topic, district, state, disease } = req.body;

    const queryTarget = topic || `Latest ${disease || 'Dengue and viral fever'} outbreak alerts, monsoon health advisory, and public health guidelines in ${district || 'Karnataka / South India'} 2026`;

    if (!genAi || !apiKey) {
      return res.json({
        bulletin: `Live Search Grounding (Simulated): Public health authorities report seasonal vector-borne disease clusters in southern districts following recent monsoon precipitation. Primary healthcare centres are instructed to pre-position Dengue NS1 antigen kits, Paracetamol, and IV fluids while activating daily fever surveillance logs.`,
        sources: [
          { title: 'National Vector Borne Disease Control Programme Bulletin', uri: 'https://nvbdcp.gov.in' },
          { title: 'State Directorate of Health & Family Welfare Surveillance', uri: 'https://hfw.karnataka.gov.in' }
        ],
        source: 'ai-heuristic-engine'
      });
    }

    try {
      const response = await genAi.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Search for the latest, up-to-date public health intelligence: ${queryTarget}. Provide an executive briefing on outbreak epidemiology, risk zones, recommended prophylactic stock buffers, and guidelines for Primary Health Centres.`,
        config: {
          tools: [{ googleSearch: {} }],
          systemInstruction: 'You are the Chief Epidemiologist at the National Center for Disease Control and ArogyaGrid AI Command. Provide clear, accurate public health intelligence grounded in current Google Search results.'
        }
      });

      const text = response.text?.trim() || '';
      const groundingChunks = (response.candidates?.[0] as any)?.groundingMetadata?.groundingChunks || [];
      const webSearchQueries = (response.candidates?.[0] as any)?.groundingMetadata?.webSearchQueries || [];

      return res.json({
        bulletin: text || 'Live search grounded public health briefing.',
        groundingMetadata: {
          chunks: groundingChunks,
          searchQueries: webSearchQueries
        },
        source: 'gemini-2.5-flash (Google Search Grounded)'
      });
    } catch (err: any) {
      console.warn('[Search Grounding] Search tool fallback:', err?.message || err);
      const fallbackRes = await generateGeminiContentWithRetry({
        contents: `Provide an updated epidemiological briefing for ${disease || 'Dengue and acute respiratory infections'} in ${district || 'Karnataka'}. Include transmission trends, clinical triage priorities, and medicine buffer targets for rural PHCs.`,
        systemInstruction: 'You are an epidemiologist providing public health intelligence.'
      });

      return res.json({
        bulletin: fallbackRes?.text || `Seasonal surveillance indicates elevated vector activity and acute febrile illness in ${district || 'the monitoring sector'}. Recommended actions include activating 48-hour rapid diagnostic testing protocols and maintaining at least 14 days of IV fluids and antipyretics.`,
        sources: [{ title: 'Integrated Disease Surveillance Programme (IDSP)', uri: 'https://idsp.nic.in' }],
        source: fallbackRes?.modelUsed || 'ai-heuristic-engine'
      });
    }
  } catch (error: any) {
    console.error('Search grounding error:', error);
    res.status(500).json({ error: error.message || 'Failed to perform search grounding' });
  }
});

// 8. Veo Video Generation Endpoints (Veo 3.1 Fast / Lite / Standard)
// Step 1: Start Video Generation
app.post('/api/generate-video', async (req, res) => {
  try {
    const { imageBase64, mimeType = 'image/jpeg', prompt, aspectRatio = '16:9' } = req.body;

    if (!genAi || !apiKey) {
      return res.status(400).json({
        error: 'Gemini API key is not configured on the server. Please ensure GEMINI_API_KEY is set in Settings > Secrets.'
      });
    }

    if (!imageBase64) {
      return res.status(400).json({ error: 'imageBase64 photo data is required to animate image into video.' });
    }

    // Clean base64 data if it includes a data URL prefix
    const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');

    const videoPrompt = prompt || 'Cinematic, ultra-realistic high definition animation of this healthcare facility, medical drone supply delivery, emergency triage ward in action with gentle natural motion and ambient medical lighting';

    const validAspectRatio = aspectRatio === '9:16' ? '9:16' : '16:9';

    // Model candidates: prioritize veo-3.1-fast-generate-preview, fallback to veo-3.1-lite-generate-preview or veo-2.0-generate-001
    const candidateModels = [
      'veo-3.1-fast-generate-preview',
      'veo-3.1-lite-generate-preview',
      'veo-2.0-generate-001'
    ];

    let operation: any = null;
    let usedModel = '';
    let lastError: any = null;

    for (const modelName of candidateModels) {
      try {
        operation = await genAi.models.generateVideos({
          model: modelName,
          prompt: videoPrompt,
          image: {
            imageBytes: cleanBase64,
            mimeType: mimeType || 'image/jpeg'
          },
          config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: validAspectRatio
          }
        });
        if (operation && operation.name) {
          usedModel = modelName;
          break;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`[Veo Video] Failed starting with model ${modelName}:`, err?.message || err);
      }
    }

    if (!operation || !operation.name) {
      throw lastError || new Error('Failed to initiate video generation with Veo models.');
    }

    console.log(`[Veo Video] Started operation: ${operation.name} using ${usedModel}`);
    res.json({
      operationName: operation.name,
      model: usedModel,
      aspectRatio: validAspectRatio,
      status: 'processing'
    });
  } catch (error: any) {
    console.error('Error starting video generation:', error);
    res.status(500).json({ error: error.message || 'Failed to start video generation' });
  }
});

// Step 2: Poll Video Status
app.post('/api/video-status', async (req, res) => {
  try {
    const { operationName } = req.body;

    if (!genAi || !apiKey) {
      return res.status(400).json({ error: 'GEMINI_API_KEY is not configured.' });
    }

    if (!operationName) {
      return res.status(400).json({ error: 'operationName is required' });
    }

    const op = new GenerateVideosOperation();
    op.name = operationName;

    const updated = await genAi.operations.getVideosOperation({ operation: op });

    const isDone = Boolean(updated.done);
    const hasError = Boolean(updated.error);

    res.json({
      done: isDone,
      error: updated.error || null,
      hasVideo: Boolean(updated.response?.generatedVideos?.[0]?.video?.uri)
    });
  } catch (error: any) {
    console.error('Error checking video status:', error);
    res.status(500).json({ error: error.message || 'Failed to check video status' });
  }
});

// Step 3: Stream Video Download to Client
app.post('/api/video-download', async (req, res) => {
  try {
    const { operationName } = req.body;

    if (!genAi || !apiKey) {
      return res.status(400).json({ error: 'GEMINI_API_KEY is not configured.' });
    }

    if (!operationName) {
      return res.status(400).json({ error: 'operationName is required' });
    }

    const op = new GenerateVideosOperation();
    op.name = operationName;

    const updated = await genAi.operations.getVideosOperation({ operation: op });

    if (!updated.done) {
      return res.status(400).json({ error: 'Video generation is still processing.' });
    }

    if (updated.error) {
      return res.status(500).json({ error: (updated.error as any)?.message || 'Video generation failed.' });
    }

    const uri = updated.response?.generatedVideos?.[0]?.video?.uri;
    if (!uri) {
      return res.status(404).json({ error: 'Generated video URI not found in operation response.' });
    }

    // Fetch video using server-side API key header
    const videoRes = await fetch(uri, {
      headers: {
        'x-goog-api-key': apiKey
      }
    });

    if (!videoRes.ok) {
      throw new Error(`Failed to fetch video stream from Google servers (${videoRes.status} ${videoRes.statusText})`);
    }

    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Disposition', 'inline; filename="arogya-veo-simulation.mp4"');

    const arrayBuffer = await videoRes.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    res.send(buffer);
  } catch (error: any) {
    console.error('Error downloading video:', error);
    res.status(500).json({ error: error.message || 'Failed to download video' });
  }
});

// Vite Middleware for SPA serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ArogyaGrid AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
