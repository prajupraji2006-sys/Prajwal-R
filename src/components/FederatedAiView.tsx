import React from 'react';
import {
  Globe2,
  ShieldCheck,
  Cpu,
  Lock,
  RefreshCw,
  TrendingUp,
  Layers,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Database
} from 'lucide-react';
import { useArogya } from '../context/ArogyaContext';

export const FederatedAiView: React.FC = () => {
  const { federatedNodes, federatedRounds, isTrainingFederated, runFederatedTrainingRound } = useArogya();

  const latestRound = federatedRounds[federatedRounds.length - 1];

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Sovereign AI Protocol
              </span>
              <span className="text-xs text-slate-400">BRICS Healthcare Intelligence Mesh</span>
            </div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 mt-1">
              <Globe2 className="w-5 h-5 text-teal-400" />
              <span>Federated Learning Network for Cross-Border Resource Intelligence</span>
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Trains collaborative epidemiological and demand-forecasting models across 5 sovereign nations without sharing raw patient records or identifiable telemetry.
            </p>
          </div>

          {/* Trigger Training Round Button */}
          <button
            id="btn-run-federated-round"
            onClick={runFederatedTrainingRound}
            disabled={isTrainingFederated}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-slate-950 shadow-lg shadow-teal-500/20 flex items-center gap-2 shrink-0 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${isTrainingFederated ? 'animate-spin' : ''}`} />
            <span>
              {isTrainingFederated ? 'Aggregating Sovereign Weights...' : 'Run Federated Training Round'}
            </span>
          </button>
        </div>

        {/* Global Model State Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="text-[10px] uppercase text-slate-400 font-semibold">Active Sovereign Nodes</div>
            <div className="text-xl font-bold text-slate-100 mt-0.5">{federatedNodes.length} Nations</div>
            <div className="text-[10px] text-teal-400">BRICS Healthcare Consortium</div>
          </div>

          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="text-[10px] uppercase text-slate-400 font-semibold">Global Model Accuracy</div>
            <div className="text-xl font-bold text-emerald-400 mt-0.5">
              {latestRound?.globalAccuracy || 87.4}%
            </div>
            <div className="text-[10px] text-emerald-400/80">+{latestRound?.accuracyDelta || 1.8}% vs baseline</div>
          </div>

          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="text-[10px] uppercase text-slate-400 font-semibold">Privacy Budget (ε)</div>
            <div className="text-xl font-bold text-indigo-400 mt-0.5">
              ε = {latestRound?.privacyBudgetEpsilon || 0.88}
            </div>
            <div className="text-[10px] text-indigo-400/80">Differential Privacy Guaranteed</div>
          </div>

          <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
            <div className="text-[10px] uppercase text-slate-400 font-semibold">Aggregation Protocol</div>
            <div className="text-xl font-bold text-sky-400 mt-0.5">FedAvg + DP</div>
            <div className="text-[10px] text-slate-400">Homomorphic parameter gradients</div>
          </div>
        </div>
      </div>

      {/* Sovereign Nodes Status Cards */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Sovereign Node Telemetry & Weights Status ({federatedNodes.length} Countries)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {federatedNodes.map((node) => {
            const isTraining = node.trainingStatus === 'training';
            const isUploading = node.trainingStatus === 'uploading_weights';

            return (
              <div
                key={node.countryId}
                className={`p-4 rounded-2xl border transition-all ${
                  isTraining || isUploading
                    ? 'bg-indigo-950/30 border-indigo-500/50 shadow-lg'
                    : 'bg-slate-900/80 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{node.flagEmoji}</span>
                    <div>
                      <h5 className="font-bold text-slate-100 text-sm">{node.countryName}</h5>
                      <span className="text-[10px] text-slate-400 font-mono">{node.modelVersion}</span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      isTraining
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse'
                        : isUploading
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 animate-pulse'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    {isTraining ? 'TRAINING LOCAL' : isUploading ? 'UPLOADING WEIGHTS' : 'SYNCHRONIZED'}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-300 pt-2 border-t border-slate-800">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Facilities Monitored:</span>
                    <strong className="text-slate-200">{node.facilitiesCount.toLocaleString()} PHCs</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Secure Records Trained:</span>
                    <strong className="text-slate-200">{(node.recordsTrained / 1000000).toFixed(1)}M encounters</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Local Model Accuracy:</span>
                    <strong className="text-emerald-400">{node.localAccuracy}%</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Mesh Sync Latency:</span>
                    <span className="font-mono text-slate-400">{node.latencyMs} ms</span>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Privacy: ε = {node.privacyEpsilon}</span>
                  <span>Last synced: {node.lastRoundTimestamp}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mathematical & Architectural Privacy Architecture */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-2">
          <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
            <Lock className="w-4 h-4" />
          </div>
          <h5 className="font-bold text-slate-100 text-sm">0% Raw Clinical Data Shared</h5>
          <p className="text-xs text-slate-300 leading-relaxed">
            Patient health records remain strictly within domestic sovereign health servers. No diagnostic files, identity records, or outpatient logs ever traverse national firewalls.
          </p>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
            <Cpu className="w-4 h-4" />
          </div>
          <h5 className="font-bold text-slate-100 text-sm">Federated Gradient Aggregation</h5>
          <p className="text-xs text-slate-300 leading-relaxed">
            Each nation executes local neural weight updates on its own dataset. Only masked parameter weight tensors ($\Delta W$) are broadcast to the central coordination coordinator.
          </p>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h5 className="font-bold text-slate-100 text-sm">Differential Privacy Guarantee</h5>
          <p className="text-xs text-slate-300 leading-relaxed">
            Calibrated Gaussian noise is injected into weight matrices before aggregation, mathematically guaranteeing that no individual patient condition can be reverse-engineered.
          </p>
        </div>
      </div>

      {/* Federated Rounds Training History */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-lg space-y-2">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-teal-400" />
              <span>Federated Learning Aggregation History</span>
            </h4>
            <p className="text-xs text-slate-400">
              Historical global synchronization rounds across sovereign nodes
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Round</th>
                <th className="py-3 px-3 text-center">Global Accuracy</th>
                <th className="py-3 px-3 text-center">Loss Curve</th>
                <th className="py-3 px-3 text-center">Privacy ε</th>
                <th className="py-3 px-4">Synthesis Summary</th>
                <th className="py-3 px-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {federatedRounds.map((round) => (
                <tr key={round.roundNumber} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-200">
                    Round {round.roundNumber}
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-emerald-400">
                    {round.globalAccuracy}%{' '}
                    <span className="text-[10px] font-normal text-emerald-400/80">
                      (+{round.accuracyDelta}%)
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center font-mono text-slate-300">
                    {round.loss}
                  </td>
                  <td className="py-3 px-3 text-center font-mono text-indigo-300">
                    ε = {round.privacyBudgetEpsilon}
                  </td>
                  <td className="py-3 px-4 text-slate-300 max-w-md line-clamp-1">
                    {round.insights}
                  </td>
                  <td className="py-3 px-3 text-right text-slate-400 font-mono text-[11px]">
                    {round.timestamp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
