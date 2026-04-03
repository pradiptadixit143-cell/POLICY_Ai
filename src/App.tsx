import { useState, useEffect } from 'react';
import { Shield, Sparkles } from 'lucide-react';
import PolicyManager from './components/PolicyManager';
import ChatInterface from './components/ChatInterface';
import { Policy } from './types';

export default function App() {
  const [policy, setPolicy] = useState<Policy | null>(null);

  // Load policy from localStorage on mount
  useEffect(() => {
    const savedPolicy = localStorage.getItem('app_policy');
    if (savedPolicy) {
      try {
        setPolicy(JSON.parse(savedPolicy));
      } catch (e) {
        console.error("Failed to parse saved policy", e);
      }
    }
  }, []);

  const handlePolicyUpdate = (newPolicy: Policy) => {
    setPolicy(newPolicy);
    localStorage.setItem('app_policy', JSON.stringify(newPolicy));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
              <Shield className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-tight">PolicyAI</h1>
              <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                <Sparkles size={10} className="text-blue-500" />
                Powered by Gemini
              </div>
            </div>
          </div>

          <PolicyManager policy={policy} onPolicyUpdate={handlePolicyUpdate} />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col">
        <div className="flex-1 min-h-0">
          <ChatInterface policy={policy} />
        </div>
      </main>

      {/* Footer / Status */}
      <footer className="py-4 text-center">
        {policy ? (
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium border border-emerald-100">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            Active Policy: {policy.fileName}
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-medium border border-amber-100">
            <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
            No policy attached. AI will answer using general knowledge.
          </div>
        )}
      </footer>
    </div>
  );
}

