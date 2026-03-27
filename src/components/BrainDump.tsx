import React, { useState } from 'react';
import { Sparkles, Loader2, BrainCircuit } from 'lucide-react';
import { processBrainDump, ExtractedTask } from '../services/gemini';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface BrainDumpProps {
  onTasksExtracted: (tasks: ExtractedTask[]) => void;
}

export const BrainDump: React.FC<BrainDumpProps> = ({ onTasksExtracted }) => {
  const [text, setText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleProcess = async () => {
    if (!text.trim() || isProcessing) return;

    setIsProcessing(true);
    try {
      const tasks = await processBrainDump(text);
      onTasksExtracted(tasks);
      setText('');
    } catch (error) {
      console.error("Error processing brain dump:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="glass rounded-[2rem] p-8 space-y-6 relative overflow-hidden">
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl" />
      
      <div className="flex items-center gap-4 relative z-10">
        <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-2xl">
          <BrainCircuit className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight">AI Brain Dump</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium italic">"I need to call Sarah, finish the report..."</p>
        </div>
      </div>

      <div className="relative z-10">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Unload your thoughts here. Gemini will extract tasks for you..."
          className="w-full h-40 p-5 text-sm bg-zinc-50/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-[1.5rem] focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none placeholder:text-zinc-400 dark:placeholder:text-zinc-500 leading-relaxed"
        />
        
        <div className="absolute bottom-4 right-4 flex items-center gap-2">
          <AnimatePresence>
            {text.length > 0 && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 10 }}
                onClick={handleProcess}
                disabled={isProcessing}
                className={cn(
                  "flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-xs font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 dark:shadow-none disabled:opacity-50",
                  isProcessing && "animate-pulse"
                )}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Extract Tasks
                  </>
                )}
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-widest text-center">
        Powered by Gemini 1.5 Flash
      </p>
    </div>
  );
};
