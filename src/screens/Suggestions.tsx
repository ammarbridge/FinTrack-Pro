import React, { useState, useEffect } from 'react';
import { ArrowLeft, Sparkles, AlertCircle, RefreshCw, CheckCircle2, TrendingUp, Lightbulb, Clock } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useSettings } from '../context/SettingsContext';
import { GoogleGenAI } from '@google/genai';

export default function Suggestions({ setCurrentScreen }: { setCurrentScreen: (s: string) => void }) {
  const { transactions, savingsGoals, pastSuggestions, addPastSuggestions, clearPastSuggestions } = useData();
  const { currency } = useSettings();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'new' | 'history'>('new');
  const [showClearModal, setShowClearModal] = useState(false);

  // Identify top 3 spending categories
  const getTopCategories = () => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const categoryTotals: Record<string, number> = {};
    
    expenses.forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

    return Object.entries(categoryTotals)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([name, total]) => ({ name, total }));
  };

  const topCategories = getTopCategories();

  const fetchSuggestions = async () => {
    setLoading(true);
    setError(null);
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('Gemini API key is not configured.');
      }

      const ai = new GoogleGenAI({ apiKey });

      // Prepare context for the AI
      const recentTransactions = transactions.slice(0, 20).map(t => 
        `${t.date}: ${t.type === 'income' ? '+' : '-'}${currency.symbol}${t.amount} for ${t.category} (${t.title})`
      ).join('\n');

      const goals = savingsGoals.map(g => 
        `${g.title}: ${currency.symbol}${g.saved} / ${currency.symbol}${g.target} (${Math.round((g.saved/g.target)*100)}%)`
      ).join('\n');

      const topCatsStr = topCategories.map(c => `${c.name}: ${currency.symbol}${c.total.toFixed(2)}`).join(', ');

      const prompt = `
        You are an expert financial advisor. Analyze the following user data and provide 10 actionable, specific, and encouraging financial suggestions or insights.
        
        CRITICAL: Identify that the user's top 3 spending categories are: ${topCatsStr || 'None identified yet'}.
        Include at least one specific suggestion to optimize spending in one of these top categories.

        Keep each suggestion concise (under 2 sentences).
        Format the response as a simple bulleted list using asterisks (*). Do not use markdown bolding or headers.

        Recent Transactions:
        ${recentTransactions || 'No recent transactions.'}

        Savings Goals:
        ${goals || 'No active savings goals.'}
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      const text = response.text || '';
      const parsedSuggestions = text
        .split('\n')
        .map(line => line.replace(/^[\*\-\d\.]+\s*/, '').trim())
        .filter(line => line.length > 15);

      if (parsedSuggestions.length > 0) {
        setSuggestions(parsedSuggestions);
        addPastSuggestions(parsedSuggestions);
      } else {
        const fallback = [
          "Consider setting up a new savings goal to track your future expenses.",
          "Review your recent transactions to identify areas where you can cut back.",
          "Try to save at least 20% of your income for a secure financial future."
        ];
        setSuggestions(fallback);
        addPastSuggestions(fallback);
      }
    } catch (err) {
      console.error('Error fetching suggestions:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate suggestions.');
      // Fallback suggestions
      const fallback = [
        "Consider setting up an emergency fund with 3-6 months of living expenses.",
        "Review your subscriptions and cancel any you no longer use.",
        "Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings and debt repayment."
      ];
      setSuggestions(fallback);
      addPastSuggestions(fallback);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuggestions();
  }, []);

  return (
    <div className="max-w-md mx-auto flex flex-col min-h-screen bg-background-light dark:bg-background-dark relative transition-colors duration-200">
      <header className="flex items-center p-4 pb-2 justify-between sticky top-0 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md z-10 transition-colors duration-200">
        <button onClick={() => setCurrentScreen('home')} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
          <ArrowLeft size={24} className="text-slate-900 dark:text-white" />
        </button>
        <h2 className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-tight flex-1 text-center">AI Suggestions</h2>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 p-4 pb-24 space-y-6">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 h-32 w-32 rounded-full bg-white/10 blur-2xl"></div>
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="bg-white/20 p-3 rounded-full mb-4">
              <Sparkles size={32} className="text-white" />
            </div>
            <h3 className="text-2xl font-bold mb-2">Smart Insights</h3>
            <p className="text-indigo-100 text-sm">
              Personalized financial advice powered by AI, based on your spending habits and goals.
            </p>
          </div>
        </div>

        {topCategories.length > 0 && (
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors duration-200">
            <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4">Top Spending Categories</h4>
            <div className="space-y-3">
              {topCategories.map((cat, i) => (
                <div key={cat.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`size-8 rounded-lg flex items-center justify-center text-sm font-bold ${i === 0 ? 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400' : i === 1 ? 'bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400' : 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400'}`}>
                      {i + 1}
                    </div>
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{cat.name}</span>
                  </div>
                  <span className="text-sm font-black text-slate-900 dark:text-white">{currency.symbol}{cat.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex bg-slate-200/50 dark:bg-slate-800/50 p-1 rounded-xl transition-colors duration-200">
          <button 
            onClick={() => setActiveTab('new')}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${activeTab === 'new' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
          >
            Latest
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${activeTab === 'history' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
          >
            History
          </button>
        </div>

        {activeTab === 'new' ? (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex justify-between items-center">
              <h4 className="font-bold text-slate-900 dark:text-white text-lg">Your Recommendations</h4>
              <button 
                onClick={fetchSuggestions} 
                disabled={loading}
                className="text-primary p-2 rounded-full hover:bg-primary/10 transition-colors disabled:opacity-50"
              >
                <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-xl flex items-start gap-3 text-sm transition-colors duration-200">
                <AlertCircle size={20} className="shrink-0 mt-0.5" />
                <p>{error} Showing general suggestions instead.</p>
              </div>
            )}

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm animate-pulse flex gap-4 transition-colors duration-200">
                    <div className="w-10 h-10 bg-slate-200 dark:bg-slate-800 rounded-full shrink-0"></div>
                    <div className="flex-1 space-y-2 py-1">
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {suggestions.map((suggestion, index) => (
                  <div key={index} className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex gap-4 items-start animate-in fade-in slide-in-from-bottom-4 transition-colors duration-200" style={{ animationDelay: `${index * 100}ms` }}>
                    <div className="bg-primary/10 text-primary p-2 rounded-full shrink-0 mt-0.5">
                      {index % 3 === 0 ? <Lightbulb size={20} /> : index % 3 === 1 ? <TrendingUp size={20} /> : <CheckCircle2 size={20} />}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">{suggestion}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex justify-between items-center">
              <h4 className="font-bold text-slate-900 dark:text-white text-lg">Past Suggestions</h4>
              {pastSuggestions.length > 0 && (
                <button 
                  onClick={() => setShowClearModal(true)}
                  className="text-red-500 dark:text-red-400 text-sm font-medium hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-1 rounded-lg transition-colors"
                >
                  Clear All
                </button>
              )}
            </div>
            {pastSuggestions.length === 0 ? (
              <div className="text-center py-10 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors duration-200">
                <Clock size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                <p className="text-slate-500 dark:text-slate-400 font-medium">No past suggestions yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pastSuggestions.map((suggestion, index) => {
                  const date = new Date(suggestion.date);
                  return (
                    <div key={suggestion.id} className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex gap-4 items-start transition-colors duration-200">
                      <div className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 p-2 rounded-full shrink-0 mt-0.5">
                        <Clock size={20} />
                      </div>
                      <div className="flex-1">
                        <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed mb-2">{suggestion.text}</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                          {date.toLocaleDateString()} at {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Clear History Modal */}
      {showClearModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl p-6 animate-in zoom-in-95 duration-200 border border-slate-200 dark:border-slate-800">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 flex items-center justify-center mb-4 mx-auto">
              <AlertCircle size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white text-center mb-2">Clear History?</h3>
            <p className="text-slate-500 dark:text-slate-400 text-center text-sm mb-6">
              Are you sure you want to delete all your past AI suggestions? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowClearModal(false)}
                className="flex-1 py-3 rounded-xl font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  clearPastSuggestions();
                  setShowClearModal(false);
                }}
                className="flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 transition-colors"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
