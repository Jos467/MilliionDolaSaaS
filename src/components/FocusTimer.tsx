import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Coffee, 
  Brain,
  Zap,
  Settings2,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface FocusTimerProps {
  onSessionComplete?: (duration: number) => void;
  onSessionStart?: () => void;
}

// Tomato icon component
const TomatoIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M12 2C11.5 2 11 2.5 11 3C11 3.5 11.5 4 12 4C13.5 4 15 4.5 16 5.5C17 6.5 17.5 8 17.5 9.5C17.5 11 17 12.5 16 13.5C15 14.5 13.5 15 12 15C10.5 15 9 14.5 8 13.5C7 12.5 6.5 11 6.5 9.5C6.5 8.5 6.7 7.6 7.1 6.8C7.3 6.4 7.2 5.9 6.8 5.7C6.4 5.5 5.9 5.6 5.7 6C5.2 7.1 5 8.3 5 9.5C5 11.5 5.7 13.4 7 14.7C8.3 16 10.2 16.7 12.2 16.7C14.2 16.7 16.1 16 17.4 14.7C18.7 13.4 19.4 11.5 19.4 9.5C19.4 7.5 18.7 5.6 17.4 4.3C16.1 3 14.2 2.3 12.2 2.3C12.1 2.3 12.1 2.3 12 2.3V2Z" />
    <path d="M12 2C12.6 2 13 2.4 13 3V4.1C14.5 4.3 15.8 5 16.8 6.1C17.8 7.2 18.4 8.6 18.4 10.1C18.4 11.6 17.8 13 16.8 14.1C15.8 15.2 14.5 15.9 13 16.1V18C13 18.6 12.6 19 12 19C11.4 19 11 18.6 11 18V16.1C9.5 15.9 8.2 15.2 7.2 14.1C6.2 13 5.6 11.6 5.6 10.1C5.6 8.6 6.2 7.2 7.2 6.1C8.2 5 9.5 4.3 11 4.1V3C11 2.4 11.4 2 12 2Z" fill="#EF4444" />
    <path d="M12 2C12.6 2 13 2.4 13 3V4.1C14.8 3.4 16.4 4.3 17.6 5.7C18.8 7.1 19.5 8.9 19.5 10.8C19.5 12.7 18.8 14.5 17.6 15.9C16.4 17.3 14.8 18.2 13 18.5V21C13 21.6 12.6 22 12 22C11.4 22 11 21.6 11 21V18.5C9.2 18.2 7.6 17.3 6.4 15.9C5.2 14.5 4.5 12.7 4.5 10.8C4.5 8.9 5.2 7.1 6.4 5.7C7.6 4.3 9.2 3.4 11 3.1V2C11 1.4 11.4 1 12 1Z" fill="#EF4444" opacity="0.2" />
    <path d="M10 2C10 1.4 10.4 1 11 1H13C13.6 1 14 1.4 14 2V4H10V2Z" fill="#10B981" />
  </svg>
);

export const FocusTimer: React.FC<FocusTimerProps> = ({ onSessionComplete, onSessionStart }) => {
  const [workTime, setWorkTime] = useState(25);
  const [breakTime, setBreakTime] = useState(5);
  const [timeLeft, setTimeLeft] = useState(workTime * 60);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const resetTimer = useCallback(() => {
    setIsActive(false);
    setIsBreak(false);
    setTimeLeft(workTime * 60);
  }, [workTime]);

  useEffect(() => {
    if (!isActive) {
      setTimeLeft(isBreak ? breakTime * 60 : workTime * 60);
    }
  }, [workTime, breakTime, isBreak, isActive]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  const handleTimerComplete = () => {
    if (!isMuted) {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.play();
    }

    if (!isBreak) {
      onSessionComplete?.(workTime);
      setIsBreak(true);
      setTimeLeft(breakTime * 60);
    } else {
      setIsBreak(false);
      setTimeLeft(workTime * 60);
    }
    setIsActive(false);
  };

  const toggleTimer = () => {
    if (!isActive) onSessionStart?.();
    setIsActive(!isActive);
  };
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = isBreak 
    ? ((breakTime * 60 - timeLeft) / (breakTime * 60)) * 100 
    : ((workTime * 60 - timeLeft) / (workTime * 60)) * 100;

  return (
    <div className="flex flex-col items-center justify-center py-12 relative">
      {/* Settings Button */}
      <button 
        onClick={() => setShowSettings(true)}
        className="absolute top-0 right-0 p-3 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-2xl transition-all"
      >
        <Settings2 className="w-6 h-6" />
      </button>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-zinc-950/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-sm glass rounded-[2.5rem] p-8 relative"
            >
              <button 
                onClick={() => setShowSettings(false)}
                className="absolute top-6 right-6 p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-6 h-6" />
              </button>

              <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
                <Settings2 className="w-6 h-6 text-indigo-500" />
                Timer Settings
              </h3>

              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Focus Duration (min)</label>
                  <input 
                    type="number" 
                    value={workTime}
                    onChange={(e) => setWorkTime(Number(e.target.value))}
                    className="w-full px-6 py-4 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl font-bold text-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-zinc-900 dark:text-white"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Break Duration (min)</label>
                  <input 
                    type="number" 
                    value={breakTime}
                    onChange={(e) => setBreakTime(Number(e.target.value))}
                    className="w-full px-6 py-4 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl font-bold text-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-zinc-900 dark:text-white"
                  />
                </div>
              </div>

              <button 
                onClick={() => {
                  resetTimer();
                  setShowSettings(false);
                }}
                className="w-full mt-10 py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 dark:shadow-none"
              >
                Apply Changes
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative w-80 h-80 flex items-center justify-center">
        {/* Outer Ring - Hardware Aesthetic */}
        <div className="absolute inset-0 rounded-full border-[12px] border-zinc-200 dark:border-zinc-800 shadow-inner" />
        
        {/* Progress Ring */}
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle
            cx="160"
            cy="160"
            r="140"
            fill="transparent"
            stroke="currentColor"
            strokeWidth="12"
            strokeDasharray={880}
            strokeDashoffset={880 - (880 * progress) / 100}
            className={cn(
              "transition-all duration-1000 ease-linear",
              isBreak ? "text-emerald-500" : "text-indigo-600 dark:text-indigo-500"
            )}
            style={{ transform: 'translate(0, 0)' }}
          />
        </svg>

        {/* Inner Content */}
        <div className="z-10 text-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={isBreak ? 'break' : 'work'}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center"
            >
              <div className={cn(
                "p-3 rounded-2xl mb-4 shadow-lg",
                isBreak ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
              )}>
                {isBreak ? <Coffee className="w-8 h-8" /> : <TomatoIcon className="w-8 h-8" />}
              </div>
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500 mb-2">
                {isBreak ? 'Rest Time' : 'Pomodoro Time'}
              </h2>
              <span className="text-6xl font-mono font-bold tracking-tighter text-zinc-900 dark:text-white">
                {formatTime(timeLeft)}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-12 flex items-center gap-6">
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="p-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-2xl transition-all"
        >
          {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
        </button>

        <button
          onClick={toggleTimer}
          className={cn(
            "w-20 h-20 rounded-3xl flex items-center justify-center shadow-2xl transition-all active:scale-95",
            isActive 
              ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900" 
              : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 dark:shadow-none"
          )}
        >
          {isActive ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
        </button>

        <button
          onClick={resetTimer}
          className="p-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-2xl transition-all"
        >
          <RotateCcw className="w-6 h-6" />
        </button>
      </div>

      {/* Status Badges */}
      <div className="mt-12 flex gap-4">
        <div className="px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-center gap-2 shadow-sm">
          <Brain className="w-4 h-4 text-indigo-500" />
          <span className="text-xs font-bold text-zinc-600 dark:text-zinc-400">Deep Work</span>
        </div>
        <div className="px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-center gap-2 shadow-sm">
          <Zap className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-bold text-zinc-600 dark:text-zinc-400">Focus Mode</span>
        </div>
      </div>
    </div>
  );
};
