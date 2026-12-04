import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Clock, CheckCircle2 } from 'lucide-react';

export default function CookingTimer({ initialSeconds = 300, label = 'Step Timer' }) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft(prev => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isRunning) {
      setIsRunning(false);
      setIsFinished(true);
      // Play audio beep
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1760, audioCtx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.4);
      } catch (e) {}
    }
    return () => clearInterval(interval);
  }, [isRunning, secondsLeft]);

  const toggleTimer = () => {
    if (isFinished) {
      setSecondsLeft(initialSeconds);
      setIsFinished(false);
      setIsRunning(true);
    } else {
      setIsRunning(!isRunning);
    }
  };

  const resetTimer = () => {
    setIsRunning(false);
    setIsFinished(false);
    setSecondsLeft(initialSeconds);
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`mt-3.5 inline-flex items-center gap-3 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
      isFinished
        ? 'bg-[#4F8058]/15 border-[#4F8058]/40 text-[#4F8058] dark:text-[#78A682]'
        : isRunning
        ? 'bg-[#EAA52C]/15 border-[#7B9DA5]/50 text-[#7B9DA5] dark:text-[#EAA52C]'
        : 'bg-[#EDF3F3] dark:bg-[#041A26] border-[#C2D4D3] dark:border-[#7B9DA5] text-[#041A26] dark:text-white'
    }`}>
      <Clock className={`w-3.5 h-3.5 ${isRunning ? 'animate-spin text-[#7B9DA5] dark:text-[#EAA52C]' : 'text-[#274A59] dark:text-[#C2D4D3]'}`} />
      
      <span className="text-[#274A59] dark:text-[#C2D4D3]">{label}:</span>
      
      <span className="font-mono text-sm font-bold tracking-wider text-[#041A26] dark:text-white">
        {formatTime(secondsLeft)}
      </span>

      <div className="flex items-center gap-1.5 ml-1">
        <button
          type="button"
          onClick={toggleTimer}
          className={`p-1.5 rounded-lg border transition-all ${
            isRunning 
              ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 hover:bg-amber-500/30' 
              : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30'
          }`}
          title={isRunning ? 'Pause Timer' : 'Start Timer'}
        >
          {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
        </button>

        <button
          type="button"
          onClick={resetTimer}
          className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-slate-400 hover:text-white transition-colors"
          title="Reset Timer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {isFinished && (
        <span className="flex items-center gap-1 text-emerald-400 font-bold ml-1">
          <CheckCircle2 className="w-3.5 h-3.5" /> Timer Done!
        </span>
      )}
    </div>
  );
}
