'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase Client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Static Code 95 Interactive Content
const CODE95_MODULES = [
  {
    id: 'mod-1',
    title: 'Module 1: Eco-Driving & Tech',
    titleHindi: 'मॉड्यूल 1: इको-ड्राइविंग और तकनीक',
    question: 'How can you save fuel while driving a heavy truck downhill?',
    questionHindi: 'ढलान पर भारी ट्रक चलाते समय आप ईंधन कैसे बचा सकते हैं?',
    options: [
      { text: 'Use Eco-roll/Retarder correctly', correct: true, textHindi: 'इको-रोल/रिटार्डर का सही उपयोग करें' },
      { text: 'Keep pressing the accelerator', correct: false, textHindi: 'एक्सीलेटर दबाकर रखें' },
      { text: 'Switch off the engine completely', correct: false, textHindi: 'इंजन को पूरी तरह से बंद कर दें' }
    ]
  },
  {
    id: 'mod-2',
    title: 'Module 2: Load Securing',
    titleHindi: 'मॉड्यूल 2: लोड को सुरक्षित करना',
    question: 'What is the primary tool used to secure loose cargo pallets?',
    questionHindi: 'खुले कार्गो पैलेट को सुरक्षित करने के लिए प्राथमिक उपकरण क्या है?',
    options: [
      { text: 'Lashing Straps (Zurrgurte)', correct: true, textHindi: 'लैशिंग स्ट्रैप्स (Zurrgurte)' },
      { text: 'Rope strings', correct: false, textHindi: 'साधारण रस्सी' },
      { text: 'Plastic wrap only', correct: false, textHindi: 'केवल प्लास्टिक रैप' }
    ]
  }
];

export default function EuroDriverMVP() {
  // State Management
  const [user, setUser] = useState<any>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [phrases, setPhrases] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'phrases' | 'code95'>('phrases');
  const [phraseSearch, setPhraseSearch] = useState('');

  // Quiz State
  const [currentModIndex, setCurrentModIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  useEffect(() => {
    // Check Active Session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user || null);
    });

    // Listen for Auth Shifts
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    // Fetch German-Hindi phrases
    fetchPhrases();

    return () => subscription.unsubscribe();
  }, []);

  const fetchPhrases = async () => {
    const { data, error } = await supabase.from('phrases').select('*').order('display_order');
    if (!error && data) setPhrases(data);
  };

  const handleAuth = async (type: 'login' | 'signup') => {
    if (!authEmail || !authPassword) return alert('Please fill in all details');
    const { data, error } = type === 'signup'
      ? await supabase.auth.signUp({ email: authEmail, password: authPassword })
      : await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword });

    if (error) alert(error.message);
    else if (type === 'signup') alert('Check your email for validation link!');
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const handleAnswerSubmit = (index: number, isCorrect: boolean) => {
    setSelectedAnswer(index);
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
    }
  };

  const filteredPhrases = phrases.filter(p =>
    p.german.toLowerCase().includes(phraseSearch.toLowerCase()) ||
    p.hindi.includes(phraseSearch) ||
    p.english.toLowerCase().includes(phraseSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
      {/* HEADER BAR */}
      <header className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex flex-wrap justify-between items-center shadow-lg">
        <div className="flex items-center space-x-3">
          <span className="text-3xl">🚚</span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-emerald-400">EuroDriver MVP</h1>
            <p className="text-xs text-slate-400">Indian Drivers Logistics Companion (Germany) 🇮🇳 🇩🇪</p>
          </div>
        </div>

        {user ? (
          <div className="flex items-center space-x-4 mt-2 sm:mt-0">
            <span className="bg-slate-700 px-3 py-1.5 rounded-full text-sm font-medium border border-slate-600 text-slate-300">
              👤 {user.email}
            </span>
            <button onClick={handleSignOut} className="bg-rose-600 hover:bg-rose-500 text-white text-sm px-4 py-2 rounded-lg font-semibold transition">
              Sign Out
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 mt-2 sm:mt-0 max-w-md">
            <input
              type="email" placeholder="Driver Email"
              className="bg-slate-900 border border-slate-600 rounded px-3 py-1 text-sm focus:outline-none focus:border-emerald-400"
              value={authEmail} onChange={e => setAuthEmail(e.target.value)}
            />
            <input
              type="password" placeholder="Password"
              className="bg-slate-900 border border-slate-600 rounded px-3 py-1 text-sm focus:outline-none focus:border-emerald-400"
              value={authPassword} onChange={e => setAuthPassword(e.target.value)}
            />
            <button onClick={() => handleAuth('login')} className="bg-emerald-600 hover:bg-emerald-500 text-xs px-3 py-1.5 rounded font-bold">Login</button>
            <button onClick={() => handleAuth('signup')} className="bg-slate-700 hover:bg-slate-600 text-xs px-3 py-1.5 rounded font-bold">Register</button>
          </div>
        )}
      </header>

      {/* CORE WORKSPACE */}
      <main className="max-w-6xl mx-auto p-4 sm:p-6">

        {/* TAB CONTROL */}
        <div className="flex border-b border-slate-700 mb-6">
          <button
            onClick={() => setActiveTab('phrases')}
            className={`py-3 px-6 font-bold text-lg flex items-center gap-2 border-b-2 transition ${activeTab === 'phrases' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
          >
            🗣️ Essential 100 Sentences
          </button>
          <button
            onClick={() => setActiveTab('code95')}
            className={`py-3 px-6 font-bold text-lg flex items-center gap-2 border-b-2 transition ${activeTab === 'code95' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
          >
            📋 Code 95 Prep Quiz
          </button>
        </div>

        {/* TAB 1: INTERACTIVE PHRASEBOOK */}
        {activeTab === 'phrases' && (
          <section className="space-y-6">
            <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-md">
              <label className="block text-sm font-semibold text-slate-300 mb-2">🔍 Search in Hindi, English, or German / खोजें:</label>
              <input
                type="text"
                placeholder="Type here to search (e.g., Laderampe, मदद, park)..."
                className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={phraseSearch}
                onChange={e => setPhraseSearch(e.target.value)}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredPhrases.length > 0 ? (
                filteredPhrases.map((p) => (
                  <div key={p.id} className="bg-gradient-to-br from-slate-800 to-slate-850 p-5 rounded-xl border border-slate-700 relative overflow-hidden group hover:border-emerald-500/50 transition duration-200">
                    <span className="absolute top-2 right-3 text-xs uppercase font-extrabold tracking-widest text-slate-500 bg-slate-900/80 px-2 py-0.5 rounded">
                      {p.category}
                    </span>
                    <div className="space-y-3 mt-2">
                      <div>
                        <p className="text-xs text-amber-400 font-bold uppercase tracking-wider">German / जर्मन</p>
                        <p className="text-xl font-bold text-white selection:bg-emerald-500">{p.german}</p>
                      </div>
                      <div className="border-t border-slate-700/60 pt-2">
                        <p className="text-xs text-emerald-400 font-bold uppercase tracking-wider">Hindi / हिंदी</p>
                        <p className="text-lg text-slate-200 font-medium">{p.hindi}</p>
                      </div>
                      <div className="border-t border-slate-700/60 pt-2">
                        <p className="text-xs text-sky-400 font-bold uppercase tracking-wider">English / अंग्रेजी</p>
                        <p className="text-sm text-slate-400">{p.english}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 col-span-2 text-center py-8">No matching phrases found. Try another word!</p>
              )}
            </div>
          </section>
        )}

        {/* TAB 2: INTERACTIVE CODE 95 MODULES */}
        {activeTab === 'code95' && (
          <section className="bg-slate-800 p-6 rounded-2xl border border-slate-700 max-w-2xl mx-auto shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold px-3 py-1 rounded-full">
                Interactive Learning Hub
              </span>
              <span className="text-sm text-slate-400 font-semibold">
                Score: <span className="text-emerald-400 font-bold">{quizScore}</span>
              </span>
            </div>

            {/* Current Module Details */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-white mb-1">{CODE95_MODULES[currentModIndex].title}</h3>
              <p className="text-sm text-amber-400 font-medium">{CODE95_MODULES[currentModIndex].titleHindi}</p>
            </div>

            {/* Question Card */}
            <div className="bg-slate-900 p-5 rounded-xl border border-slate-700 mb-6">
              <p className="text-base text-slate-200 font-semibold mb-2">❓ {CODE95_MODULES[currentModIndex].question}</p>
              <p className="text-sm text-slate-400 italic">👉 {CODE95_MODULES[currentModIndex].questionHindi}</p>
            </div>

            {/* Interactive Options Stack */}
            <div className="space-y-3">
              {CODE95_MODULES[currentModIndex].options.map((opt, idx) => {
                let btnStyle = "border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-750 hover:border-slate-500";
                if (selectedAnswer !== null) {
                  if (opt.correct) btnStyle = "border-emerald-500 bg-emerald-950/80 text-emerald-300 pointer-events-none";
                  else if (selectedAnswer === idx) btnStyle = "border-rose-500 bg-rose-950/80 text-rose-300 pointer-events-none";
                  else btnStyle = "border-slate-800 bg-slate-900/40 text-slate-500 pointer-events-none";
                }

                return (
                  <button
                    key={idx}
                    disabled={selectedAnswer !== null}
                    onClick={() => handleAnswerSubmit(idx, opt.correct)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition duration-150 flex flex-col ${btnStyle}`}
                  >
                    <span className="font-medium text-base">{opt.text}</span>
                    <span className="text-xs opacity-80 mt-0.5">{opt.textHindi}</span>
                  </button>
                );
              })}
            </div>

            {/* Next Control */}
            {selectedAnswer !== null && (
              <div className="mt-6 pt-4 border-t border-slate-700 flex justify-end">
                <button
                  onClick={() => {
                    setSelectedAnswer(null);
                    if (currentModIndex < CODE95_MODULES.length - 1) {
                      setCurrentModIndex(prev => prev + 1);
                    } else {
                      alert(`🏁 Training Module Quiz Complete! Total Score: ${quizScore + (CODE95_MODULES[currentModIndex].options[selectedAnswer]?.correct ? 1 : 0)}`);
                      setCurrentModIndex(0);
                      setQuizScore(0);
                    }
                  }}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl transition shadow-md"
                >
                  {currentModIndex < CODE95_MODULES.length - 1 ? 'Next Module ➡️' : 'Restart Training 🔄'}
                </button>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}