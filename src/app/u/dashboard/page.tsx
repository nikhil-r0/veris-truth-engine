"use client";

import React, { useState, useEffect } from 'react';
import { Shield, Search, List, X, Share2, Clock, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import { ReactFlowProvider } from 'reactflow';
import { db, auth } from '@/lib/firebase';
import { collection, getDocs, addDoc, Timestamp } from 'firebase/firestore';
import { Investigation, InvestigationStatus, ThreatLevel, GraphContext, EvidenceItem, MediaItem, MediaType } from '@/lib/schema-types';
import EvidenceCard from "@/components/Evidence";
import InvestigationGraph from '@/components/InvestigationGraph';

/**
 * Parses a Python `repr()` string for an Evidence object into a structured JS object.
 * NOTE: This is a best-effort workaround. The ideal solution is to store
 * structured data (maps/objects) in Firestore directly from the backend.
 * @param repr The string representation of the evidence object.
 * @returns A structured Evidence object or null if parsing fails.
 */
function parseEvidenceString(repr: string): EvidenceItem | null {
  try {
    const data: any = {
      media: [],
      mentioned_accounts: [],
      hashtags: []
    };

    // Helper to extract a value for a given key. Handles simple strings and None.
    const extractValue = (key: string) => {
      const match = repr.match(new RegExp(`${key}=('.*?'|None)`));
      if (match) {
        if (match[1] === 'None') return null;
        return match[1].slice(1, -1); // Remove quotes
      }
      return undefined;
    };
    
    data.evidence_id = extractValue('evidence_id');
    data.source_type = extractValue('source_type');
    data.url = extractValue('url');
    data.author_id = extractValue('author_id');
    
    // Extract complex content string separately to handle escaped quotes
    const contentMatch = repr.match(/content=(".*?"|'.*?')/);
     if (contentMatch && contentMatch[1]) {
        data.content = contentMatch[1].slice(1, -1)
            .replace(/\\"/g, '"')
            .replace(/\\'/g, "'");
    } else {
        data.content = '';
    }

    // Extract and parse timestamp
    const timestampMatch = /timestamp=datetime\.datetime\(([^)]+)\)/.exec(repr);
    if (timestampMatch && timestampMatch[1]) {
      const args = timestampMatch[1].split(',').map(s => parseInt(s.trim(), 10));
      // JS month is 0-indexed
      const [year, month, day, hour, minute, second, micro] = args;
      data.timestamp = new Date(year, month - 1, day, hour, minute, second, micro / 1000).toISOString();
    }

    // Extract and parse media items
    const mediaMatch = /media=\[(.*?)\]/.exec(repr);
    if (mediaMatch && mediaMatch[1]) {
      const mediaItemsStr = mediaMatch[1];
      const mediaItemRegex = /MediaItem\(([^)]+)\)/g;
      let itemMatch;
      while ((itemMatch = mediaItemRegex.exec(mediaItemsStr)) !== null) {
        const mediaData: any = {};
        const propsStr = itemMatch[1];
        // Regex to capture key='value', key=<...>, or key=None
        const propsRegex = /(\w+)=('.*?'|<MediaType\.\w+: '.*?'|[^,]+(?=, |$))/g;
        let propMatch;
        while ((propMatch = propsRegex.exec(propsStr)) !== null) {
          const key = propMatch[1];
          let value = propMatch[2].trim();
          if (value.startsWith("'") && value.endsWith("'")) {
            mediaData[key] = value.slice(1, -1);
          } else if (value.startsWith('<MediaType')) {
            mediaData[key] = value.match(/'(.*?)'/)?.[1] || 'UNKNOWN';
          } else if (value === 'None') {
            mediaData[key] = null;
          } else {
            mediaData[key] = value;
          }
        }
        if (mediaData.media_id) {
          data.media.push(mediaData as MediaItem);
        }
      }
    }

    if (!data.evidence_id) return null;

    return data as EvidenceItem;

  } catch (error) {
    console.error("Failed to parse evidence string:", repr, error);
    return null;
  }
}


const ThreatLevelBadge = ({ level }: { level: ThreatLevel }) => {
  const getStyles = () => {
    switch (level) {
      case ThreatLevel.CRITICAL:
        return 'bg-red-600 text-white';
      case ThreatLevel.HIGH:
        return 'bg-red-500 text-white';
      case ThreatLevel.MODERATE:
        return 'bg-yellow-500 text-white';
      case ThreatLevel.LOW:
        return 'bg-green-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  return (
    <span className={`px-3 py-1 text-sm font-bold rounded-full shadow ${getStyles()}`}>
      {level}
    </span>
  );
};

const InvestigationList = ({ investigations, onSelect, selectedId }: {
  investigations: Investigation[],
  onSelect: (id: string) => void,
  selectedId: string | null
}) => (
  <div className="bg-gray-800/50 p-6 rounded-2xl shadow-xl">
    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-indigo-300">
      <List size={24}/> Investigations
    </h2>
    <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent">
      {investigations.map(inv => (
        <div
          key={inv.investigation_id}
          onClick={() => onSelect(inv.investigation_id)}
          className={`p-4 rounded-xl cursor-pointer transition-all duration-200 shadow-sm ${
            selectedId === inv.investigation_id
              ? 'bg-indigo-600/80 ring-2 ring-indigo-400'
              : 'bg-gray-700/60 hover:bg-gray-700'
          }`}
        >
          <div className="flex justify-between items-start mb-3">
            <p className="font-semibold text-white truncate pr-2">{inv.initial_query}</p>
            <span className={`px-2 py-1 text-xs font-bold rounded-full shadow ${
              inv.status === InvestigationStatus.RUNNING ? 'bg-blue-500 text-white' :
              inv.status === InvestigationStatus.COMPLETED ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
            }`}>
              {inv.status}
            </span>
          </div>

          {inv.final_conclusion && (
            <div className="flex items-center gap-2 mb-3">
              <ThreatLevelBadge level={inv.final_conclusion.threat_assessment.threat_level} />
              <span className="text-xs text-gray-400">
                Trust Score: {(inv.final_conclusion.threat_assessment.average_trust_score * 100).toFixed(0)}%
              </span>
            </div>
          )}

          <div className="flex flex-wrap gap-4 text-xs text-gray-400">
            <span>ID: {inv.investigation_id}</span>
            <span>Cycles: {inv.final_conclusion?.investigation_summary.total_cycles_completed || 0}</span>
            <span>Evidence: {inv.final_conclusion?.investigation_summary.total_evidence_collected || 0}</span>
          </div>

          {inv.updated_at && (
            <p className="text-xs text-gray-400 mt-2">
              Updated: {new Date(inv.updated_at).toLocaleString()}
            </p>
          )}
        </div>
      ))}
    </div>
  </div>
);

const InvestigationDetail = ({ investigation, onOpenGraph }: {
  investigation: Investigation,
  onOpenGraph: (graphData: GraphContext) => void
}) => {
  return (
    <div className="bg-gray-800/50 p-6 rounded-2xl shadow-xl">
      <div className="mb-8 border-b border-gray-700 pb-4">
        <h2 className="text-3xl font-extrabold mb-3">{investigation.initial_query}</h2>
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
          <span>ID: {investigation.investigation_id}</span>
          <span>Current Cycle: {investigation.cycle_id}</span>
          {investigation.vip_targets && investigation.vip_targets.length > 0 && (
            <span>Targets: {investigation.vip_targets.join(', ')}</span>
          )}
        </div>
      </div>

      {investigation.investigation_complete_reason && (
        <div className="bg-gray-900/70 p-4 rounded-lg mb-6 shadow">
          <h3 className="font-bold text-lg mb-2 flex items-center gap-2 text-green-400">
            <CheckCircle size={20} />
            Investigation Complete
          </h3>
          <p className="text-gray-300">{investigation.investigation_complete_reason}</p>
        </div>
      )}

      {investigation.final_conclusion && (
        <div className="bg-gray-900/70 p-6 rounded-lg mb-8 shadow">
          <h3 className="font-bold text-xl mb-4 flex items-center gap-2 text-indigo-300">
            <TrendingUp size={20} />
            Final Assessment
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
            <div>
              <h4 className="font-semibold mb-2">Threat Assessment</h4>
              <div className="flex items-center gap-3 mb-2">
                <ThreatLevelBadge level={investigation.final_conclusion.threat_assessment.threat_level} />
                <span className="text-sm text-gray-300">
                  Avg Trust Score: {(investigation.final_conclusion.threat_assessment.average_trust_score * 100).toFixed(1)}%
                </span>
              </div>
              <p className="text-sm text-gray-400">{investigation.final_conclusion.threat_assessment.summary}</p>
            </div>

            <div>
              <h4 className="font-semibold mb-2">Investigation Stats</h4>
              <div className="space-y-1 text-sm text-gray-300">
                <p>Cycles Completed: {investigation.final_conclusion.investigation_summary.total_cycles_completed}</p>
                <p>Evidence Collected: {investigation.final_conclusion.investigation_summary.total_evidence_collected}</p>
                <p>Entities Investigated: {investigation.final_conclusion.investigation_summary.entities_investigated.length}</p>
              </div>
            </div>
          </div>

          {investigation.final_conclusion.recommendations.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2">Recommendations</h4>
              <ul className="space-y-2">
                {investigation.final_conclusion.recommendations.map((rec, idx) => (
                  <li key={idx} className="text-sm text-gray-300 flex items-start gap-2">
                    <AlertTriangle className="text-yellow-400 mt-0.5 flex-shrink-0" size={14} />
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {investigation.current_query && (
        <div className="bg-gray-900/50 p-4 rounded-lg mb-8">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-bold text-indigo-300">Current Query</h3>
            {investigation.graph_context && (
              <button
                onClick={() => onOpenGraph(investigation.graph_context!)}
                className="flex items-center gap-2 text-sm bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded-md font-semibold transition"
              >
                <Share2 size={16}/>
                View Graph
              </button>
            )}
          </div>
          <p className="text-sm text-gray-400 italic">"{investigation.current_query}"</p>
        </div>
      )}

      {investigation.final_conclusion?.investigation_timeline && (
        <div className="bg-gray-900/50 p-4 rounded-lg mb-8">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-indigo-300">
            <Clock size={18} />
            Investigation Timeline
          </h3>
          <div className="space-y-5">
            {investigation.final_conclusion.investigation_timeline.map((entry, idx) => (
              <div key={idx} className="border-l-2 border-indigo-500 pl-4">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="font-semibold">Cycle {entry.cycle}</span>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    entry.decision === 'continue' ? 'bg-blue-500 text-white' : 'bg-green-500 text-white'
                  }`}>
                    {entry.decision}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(entry.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm text-gray-300 mb-2">Query: "{entry.query}"</p>
                <p className="text-xs text-gray-400 mb-1">Found: {entry.evidence_found} evidence items</p>
                 {/* Reasoning as clean split paragraphs */}
                 <div className="text-sm font-medium text-gray-200 leading-relaxed space-y-2">
                  {entry.reasoning
                    .replace(/\*\*/g, "")        // remove all **
                    .replace(/\[.*?\]/g, "")     // remove anything inside []
                    .split(/\n|(?=\d+\.\s)/)     // split by newlines or numbered list
                    .filter(Boolean)
                    .map((point, idx) => (
                      <p key={idx}>{point.trim()}</p>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-6">
        <h3 className="text-xl font-bold text-indigo-300">Evidence Collected</h3>
        {investigation.processed_evidence && investigation.processed_evidence.length > 0 ? (
          <div className="space-y-6">
            {investigation.processed_evidence
              .filter((evidence): evidence is EvidenceItem => !!(evidence && evidence.evidence_id && typeof evidence.content === 'string'))
              .map(evidence => (
                <EvidenceCard key={evidence.evidence_id} evidence={evidence} />
            ))}
          </div>
        ) : (
          <p className="text-gray-400">No evidence collected yet.</p>
        )}
      </div>

      {investigation.new_analysis && investigation.new_analysis.length > 0 && (
        <div className="mt-10 space-y-5">
          <h3 className="text-xl font-bold text-indigo-300">Analysis Results</h3>
        <div className="grid gap-4">
          {investigation.new_analysis.map(analysis => (
            <div key={analysis.analysis_id} className="bg-gray-900/70 p-4 rounded-lg shadow hover:shadow-md transition">
            <div className="flex justify-between items-start mb-2">
            <span className="font-semibold text-sm">{analysis.flag_reason}</span>
            <span className={`px-2 py-1 text-xs rounded-full ${
            analysis.trust_score >= 0.7 ? 'bg-green-500 text-white' :
            analysis.trust_score >= 0.4 ? 'bg-yellow-500 text-white' : 'bg-red-500 text-white'
            }`}>
            {(analysis.trust_score * 100).toFixed(0)}% trust
            </span>
            </div>
            <p className="text-sm text-gray-400">Evidence: {analysis.evidence_id}</p>
            <p className="text-xs text-gray-500 mt-2">{analysis.reasoning}</p>
            </div>
          ))}
        </div>
        </div>
      )}
    </div>
  );
};

export default function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [investigations, setInvestigations] = useState<Investigation[]>([]);
  const [selectedInvestigation, setSelectedInvestigation] = useState<Investigation | null>(null);
  const [newQuery, setNewQuery] = useState('');
  const [isGraphModalOpen, setIsGraphModalOpen] = useState(false);
  const [selectedGraphData, setSelectedGraphData] = useState<GraphContext | null>(null);

  // Utility function to convert timestamp to ISO string
  const convertTimestamp = (timestamp: any): string => {
    if (timestamp && typeof timestamp === 'string') {
      return new Date(timestamp).toISOString();
    } else if (timestamp && typeof timestamp.toDate === 'function') {
      return timestamp.toDate().toISOString();
    }
    return timestamp || '';
  };

  useEffect(() => {
    const fetchInvestigations = async () => {
      setIsLoading(true);
      try {
        const user = auth.currentUser;
        if (!user) {
          throw new Error('User not authenticated');
        }
        const investigationsRef = collection(db, `users/${user.uid}/investigations`);
        const querySnapshot = await getDocs(investigationsRef);

        const investigationsData: Investigation[] = querySnapshot.docs.map(doc => {
          const data = doc.data();
          const rawEvidence = data.new_evidence || [];
          return {
            ...data,
            investigation_id: doc.id,
            updated_at: convertTimestamp(data.updated_at),
            cycle_decisions: data.cycle_decisions?.map((decision: any) => ({
              ...decision,
              timestamp: convertTimestamp(decision.timestamp)
            })) || [],
            final_conclusion: data.final_conclusion
              ? {
                  ...data.final_conclusion,
                  investigation_timeline: data.final_conclusion.investigation_timeline?.map((entry: any) => ({
                    ...entry,
                    timestamp: convertTimestamp(entry.timestamp)
                  })) || [],
                  investigation_summary: {
                    ...data.final_conclusion.investigation_summary,
                    completion_timestamp: convertTimestamp(data.final_conclusion.investigation_summary.completion_timestamp)
                  }
                }
              : undefined,
            new_evidence: rawEvidence,
            processed_evidence: rawEvidence.map(parseEvidenceString).filter((e: EvidenceItem | null): e is EvidenceItem => e !== null),
          } as Investigation;
        });

        setInvestigations(investigationsData);
        if (investigationsData.length > 0) {
          setSelectedInvestigation(investigationsData[0]);
        }
      } catch (error) {
        console.error('Failed to fetch investigations:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInvestigations();
  }, []);

  const handleSelectInvestigation = (id: string) => {
    const investigation = investigations.find(inv => inv.investigation_id === id);
    if (investigation) {
      setSelectedInvestigation(investigation);
    }
  };

  const handleStartInvestigation = async () => {
    if (!newQuery.trim()) {
      alert("Please enter a query to start an investigation.");
      return;
    }

    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('User not authenticated');
      }
      const vipTargets = ["VerisTruth", "VerisProject"];
      const newInvestigation = {
        initial_query: newQuery,
        vip_targets: vipTargets,
        status: InvestigationStatus.RUNNING,
        cycle_id: 0,
        updated_at: Timestamp.fromDate(new Date()),
        investigation_id: `inv_${new Date().toISOString().replace(/[-:T.]/g, '_')}`,
        cycle_decisions: [],
        final_conclusion: null,
        new_analysis: [],
        new_evidence: [],
        processed_evidence: [],
        graph_context: null,
        investigation_complete_reason: null
      };
      const investigationsRef = collection(db, `users/${user.uid}/investigations`);
      await addDoc(investigationsRef, newInvestigation);
      alert(`Started investigation for: "${newQuery}"`);
      setNewQuery('');
      // Refresh investigations
      const querySnapshot = await getDocs(investigationsRef);
      const investigationsData: Investigation[] = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const rawEvidence = data.new_evidence || [];
        return {
          ...data,
          investigation_id: doc.id,
          updated_at: convertTimestamp(data.updated_at),
          cycle_decisions: data.cycle_decisions?.map((decision: any) => ({
            ...decision,
            timestamp: convertTimestamp(decision.timestamp)
          })) || [],
          final_conclusion: data.final_conclusion
            ? {
                ...data.final_conclusion,
                investigation_timeline: data.final_conclusion.investigation_timeline?.map((entry: any) => ({
                  ...entry,
                  timestamp: convertTimestamp(entry.timestamp)
                })) || [],
                investigation_summary: {
                  ...data.final_conclusion.investigation_summary,
                  completion_timestamp: convertTimestamp(data.final_conclusion.investigation_summary.completion_timestamp)
                }
              }
            : undefined,
            new_evidence: rawEvidence,
            processed_evidence: rawEvidence.map(parseEvidenceString).filter((e: EvidenceItem | null): e is EvidenceItem => e !== null),
        } as Investigation;
      });
      setInvestigations(investigationsData);
      setSelectedInvestigation(investigationsData.find(inv => inv.investigation_id === newInvestigation.investigation_id) || null);
    } catch (error) {
      console.error('Failed to start investigation:', error);
      alert('Failed to start investigation. Please try again.');
    }
  };

  const handleOpenGraphModal = (graphData: GraphContext) => {
    setSelectedGraphData(graphData);
    setIsGraphModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto mb-4"></div>
          <p className="text-xl">Loading investigations...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gray-900 text-white p-6 lg:p-10 mt-10">
        <div className="max-w-7xl mx-auto">
          <header className="mb-10">
            <h1 className="text-4xl font-extrabold tracking-tight text-indigo-400">Investigation Dashboard</h1>
            <p className="text-gray-400 mt-2">Monitor threats and analyze evidence in real-time.</p>
          </header>

          <div className="bg-gray-800/50 p-6 rounded-2xl shadow-xl mb-10">
            <h2 className="text-2xl font-bold mb-5 flex items-center gap-2 text-indigo-300">
              <Search size={24} />
              New Investigation
            </h2>
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                value={newQuery}
                onChange={(e) => setNewQuery(e.target.value)}
                placeholder="e.g., 'Check for impersonation of @VerisTruth'"
                className="flex-grow bg-gray-700/60 p-3 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white placeholder-gray-400"
              />
              <button
                onClick={handleStartInvestigation}
                className="bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-lg font-semibold transition flex items-center justify-center gap-2 min-w-fit"
              >
                <Shield size={20} />
                Start Investigation
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <InvestigationList
                investigations={investigations}
                onSelect={handleSelectInvestigation}
                selectedId={selectedInvestigation?.investigation_id || null}
              />
            </div>
            <div className="lg:col-span-2">
              {selectedInvestigation ? (
                <InvestigationDetail
                  investigation={selectedInvestigation}
                  onOpenGraph={handleOpenGraphModal}
                />
              ) : (
                <div className="text-center p-10 bg-gray-800/50 rounded-2xl shadow">
                  <p className="text-gray-400 text-lg">Select an investigation to view its details.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {isGraphModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-6">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-5 border-b border-gray-700">
              <h2 className="text-xl font-bold text-indigo-300">Investigation Graph</h2>
              <button
                onClick={() => setIsGraphModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-700 transition"
              >
                <X size={24} />
              </button>
            </div>
            <div className="flex-1 p-4 overflow-hidden">
              {selectedGraphData && (
                <ReactFlowProvider>
                  <InvestigationGraph graphData={selectedGraphData} />
                </ReactFlowProvider>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

