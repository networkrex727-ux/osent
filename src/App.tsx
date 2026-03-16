/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Search, Trash2, Copy, Shield, Terminal, Cpu, Globe, User, MapPin, Phone, Mail, Share2, AlertTriangle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Matrix Background Component ---
const MatrixBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$#@%&*()_+-=[]{}|;:,.<>?/\\';
    const fontSize = 16;
    const columns = Math.floor(width / fontSize);
    const drops: number[] = new Array(columns).fill(1);

    const draw = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#0f0'; // Neon green
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = characters.charAt(Math.floor(Math.random() * characters.length));
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 33);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const newColumns = Math.floor(width / fontSize);
      drops.length = newColumns;
      drops.fill(1);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 opacity-20 pointer-events-none" />;
};

// --- Main App Component ---
export default function App() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<any>(null);
  const [rawResponse, setRawResponse] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [terminalText, setTerminalText] = useState('');
  const [introDone, setIntroDone] = useState(false);

  const introMessages = [
    "Initializing OSINT Scanner...",
    "Connecting Intelligence Database...",
    "Access Granted."
  ];

  useEffect(() => {
    let currentMsgIndex = 0;
    let currentCharIndex = 0;
    let timeout: NodeJS.Timeout;

    const typeText = () => {
      if (currentMsgIndex < introMessages.length) {
        const currentMsg = introMessages[currentMsgIndex];
        if (currentCharIndex < currentMsg.length) {
          setTerminalText(prev => prev + currentMsg[currentCharIndex]);
          currentCharIndex++;
          timeout = setTimeout(typeText, 50);
        } else {
          setTerminalText(prev => prev + '\n');
          currentMsgIndex++;
          currentCharIndex = 0;
          timeout = setTimeout(typeText, 500);
        }
      } else {
        setIntroDone(true);
      }
    };

    typeText();
    return () => clearTimeout(timeout);
  }, []);

  const handleScan = async () => {
    if (!phoneNumber.trim()) {
      setError("Please enter a valid phone number.");
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);
    setProgress(0);

    const loadingSteps = [
      "Scanning intelligence database...",
      "Decrypting records...",
      "Fetching OSINT data..."
    ];

    // Simulate progress and messages
    let step = 0;
    const interval = setInterval(() => {
      if (step < loadingSteps.length) {
        setLoadingMessage(loadingSteps[step]);
        setProgress((step + 1) * 33);
        step++;
      }
    }, 1000);

    try {
      const response = await fetch(`https://mkybahxuncfwlianinbc.supabase.co/functions/v1/number?number=${phoneNumber}`);
      if (!response.ok) throw new Error("API Request Failed");
      const data = await response.json();
      
      // Wait for simulation to finish
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      clearInterval(interval);
      setRawResponse(data);
      const extractedResults = data.result?.result || [];
      setResults(extractedResults);
      setProgress(100);
    } catch (err) {
      clearInterval(interval);
      setError("Failed to fetch data. Intelligence database unreachable.");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setPhoneNumber('');
    setResults(null);
    setError(null);
  };

  const copyToClipboard = () => {
    if (!results) return;
    const text = JSON.stringify(results, null, 2);
    navigator.clipboard.writeText(text);
    alert("Results copied to clipboard!");
  };

  return (
    <div className="min-h-screen bg-black text-cyan-400 font-mono selection:bg-cyan-900 selection:text-cyan-100 overflow-x-hidden">
      <MatrixBackground />

      {/* Header */}
      <header className="relative z-10 border-b border-cyan-900/50 bg-black/80 backdrop-blur-md p-4 sticky top-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-950 rounded-lg border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
              <Shield className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tighter text-white">
                PRAGYAN <span className="text-cyan-500">OSINT</span> LAB
              </h1>
              <p className="text-xs text-cyan-600 uppercase tracking-widest">Advanced Cyber Intelligence Tools</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 font-sans">
              Developer & Owner: <span className="text-cyan-400 font-mono">Pragyan Srivastava</span>
            </p>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-4xl mx-auto p-6 space-y-8">
        {/* Terminal Intro */}
        <section className="bg-black/60 border border-cyan-900/50 rounded-lg p-4 shadow-2xl backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-2 border-b border-cyan-900/30 pb-2">
            <Terminal className="w-4 h-4 text-green-500" />
            <span className="text-xs text-green-500 uppercase tracking-tighter">System Console</span>
          </div>
          <pre className="text-sm text-green-400 whitespace-pre-wrap min-h-[60px]">
            {terminalText}
            {!introDone && <span className="animate-pulse">_</span>}
          </pre>
        </section>

        {/* Tool Section */}
        <AnimatePresence>
          {introDone && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-gray-900/40 border border-cyan-500/20 rounded-2xl p-8 backdrop-blur-xl shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-30"></div>
                
                <div className="flex flex-col items-center text-center mb-8">
                  <div className="w-16 h-16 bg-cyan-950/50 rounded-full flex items-center justify-center mb-4 border border-cyan-500/30 group-hover:scale-110 transition-transform duration-500">
                    <Cpu className="w-8 h-8 text-cyan-400 animate-pulse" />
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-2">Phone Intelligence Lookup</h2>
                  <p className="text-gray-400 text-sm max-w-md">Enter a phone number to scan global intelligence databases for ownership and risk assessment.</p>
                </div>

                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                      <Phone className="w-5 h-5 text-cyan-600" />
                    </div>
                    <input
                      type="text"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="Enter Phone Number (Example: 9876543210)"
                      className="w-full bg-black/50 border border-cyan-900/50 rounded-xl py-4 pl-12 pr-4 text-cyan-100 placeholder:text-cyan-900 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleScan}
                      disabled={loading}
                      className="flex-1 md:flex-none bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-900 text-black font-bold py-4 px-8 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                    >
                      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                      SCAN NUMBER
                    </button>
                    <button
                      onClick={handleClear}
                      className="bg-gray-800 hover:bg-gray-700 text-gray-300 p-4 rounded-xl transition-all active:scale-95 border border-gray-700"
                    >
                      <Trash2 className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                {/* Loading State */}
                {loading && (
                  <div className="mt-8 space-y-4">
                    <div className="flex justify-between text-xs text-cyan-500 uppercase tracking-widest">
                      <span>{loadingMessage}</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-1 w-full bg-cyan-950 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.8)]"
                      />
                    </div>
                  </div>
                )}

                {/* Error State */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="mt-6 p-4 bg-red-950/30 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-400 text-sm"
                  >
                    <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                    {error}
                  </motion.div>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Results Dashboard */}
        <AnimatePresence>
          {rawResponse && (
            <motion.section
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold flex items-center gap-2 text-white">
                  <Terminal className="w-5 h-5 text-cyan-500" />
                  Raw Intelligence Data
                </h3>
                <button
                  onClick={copyToClipboard}
                  className="text-xs flex items-center gap-2 bg-cyan-950/50 hover:bg-cyan-900/50 border border-cyan-500/30 px-3 py-2 rounded-lg transition-colors"
                >
                  <Copy className="w-4 h-4" />
                  COPY RAW DATA
                </button>
              </div>

              <div className="bg-black/80 border border-cyan-500/30 rounded-2xl p-6 backdrop-blur-xl shadow-[0_0_30px_rgba(6,182,212,0.1)] overflow-hidden relative group">
                <div className="absolute top-0 left-0 w-full h-1 bg-cyan-500/20"></div>
                <pre className="text-xs md:text-sm text-cyan-400 font-mono whitespace-pre-wrap break-all leading-relaxed max-h-[500px] overflow-y-auto custom-scrollbar">
                  {JSON.stringify(rawResponse, null, 2)}
                </pre>
              </div>

              <div className="text-center py-8">
                <p className="text-2xl font-black italic tracking-tighter animate-pulse text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-white to-cyan-500 drop-shadow-[0_0_10px_rgba(6,182,212,0.8)]">
                  LEAK BY PRAGYAN
                </p>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-cyan-900/50 bg-black/80 backdrop-blur-md p-8 mt-12">
        <div className="max-w-7xl mx-auto text-center space-y-4">
          <div className="flex justify-center gap-6 text-cyan-900">
            <Globe className="w-5 h-5" />
            <Shield className="w-5 h-5" />
            <Terminal className="w-5 h-5" />
          </div>
          <p className="text-sm font-bold text-white tracking-widest uppercase">PRAGYAN OSINT LAB</p>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Advanced Cyber Intelligence Platform. Authorized personnel only. All scans are logged for security auditing.
          </p>
          <div className="pt-4 border-t border-cyan-900/20">
            <p className="text-[10px] text-cyan-800 uppercase tracking-[0.3em]">
              Developer: <span className="text-cyan-600">Pragyan Srivastava</span> &copy; 2026
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function ResultCard({ icon, label, value, delay, variant = 'default' }: { icon: React.ReactNode, label: string, value: string, delay: number, variant?: 'default' | 'danger' }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className={`p-4 rounded-xl border backdrop-blur-md transition-all hover:scale-[1.02] cursor-default group ${
        variant === 'danger' 
        ? 'bg-red-950/10 border-red-500/20 hover:border-red-500/40' 
        : 'bg-white/5 border-white/10 hover:border-cyan-500/30'
      }`}
    >
      <div className="flex items-center gap-3 mb-1">
        <div className={`p-1.5 rounded-lg ${variant === 'danger' ? 'text-red-500 bg-red-500/10' : 'text-cyan-500 bg-cyan-500/10'}`}>
          {React.cloneElement(icon as React.ReactElement, { size: 16 })}
        </div>
        <span className="text-[10px] uppercase tracking-widest text-gray-500 group-hover:text-cyan-600 transition-colors">{label}</span>
      </div>
      <div className={`text-sm font-bold truncate ${variant === 'danger' ? 'text-red-400' : 'text-cyan-100'}`}>
        {value}
      </div>
    </motion.div>
  );
}
