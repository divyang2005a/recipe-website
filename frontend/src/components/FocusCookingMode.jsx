import React, { useState, useEffect } from 'react';
import { 
  X, ChevronLeft, ChevronRight, Play, Pause, RotateCcw, 
  Clock, Sparkles, CheckCircle2, CheckSquare, Square, 
  ChefHat, Lightbulb, Bot, MessageSquare, Volume2, Mic, MicOff 
} from 'lucide-react';
import AiRecipeAssistant from './AiRecipeAssistant';

export default function FocusCookingMode({ recipe, onClose }) {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [isIngredientsOpen, setIsIngredientsOpen] = useState(false);
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState('');

  // Read current cooking instruction aloud via Web Speech Synthesis
  const speakInstruction = (textToRead = null) => {
    const text = textToRead || `Step ${currentStepIdx + 1}: ${currentStep.instruction}`;
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.95;
        window.speechSynthesis.speak(utterance);
        setVoiceFeedback('🔊 Reading step aloud...');
        setTimeout(() => setVoiceFeedback(''), 2500);
      } else {
        setVoiceFeedback('Speech synthesis not supported in this browser.');
      }
    } catch (_) {}
  };

  // Voice Command Listener (Next, Previous, Repeat, Start Timer, Pause Timer)
  const toggleVoiceCommand = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceFeedback('Voice recognition unavailable — use Next/Prev/Speak buttons.');
      setTimeout(() => setVoiceFeedback(''), 3000);
      return;
    }
    if (isVoiceListening) {
      setIsVoiceListening(false);
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = false;
      setIsVoiceListening(true);
      setVoiceFeedback('🎙️ Listening: say "Next", "Repeat", "Start timer", or "Pause"...');

      rec.onresult = (event) => {
        const transcript = (event.results[0][0].transcript || '').toLowerCase();
        setVoiceFeedback(`Heard: "${transcript}"`);
        if (transcript.includes('next')) {
          setCurrentStepIdx(prev => Math.min(instructions.length - 1, prev + 1));
        } else if (transcript.includes('back') || transcript.includes('previous')) {
          setCurrentStepIdx(prev => Math.max(0, prev - 1));
        } else if (transcript.includes('repeat') || transcript.includes('read')) {
          speakInstruction();
        } else if (transcript.includes('start')) {
          setIsRunning(true);
        } else if (transcript.includes('pause') || transcript.includes('stop')) {
          setIsRunning(false);
        }
        setIsVoiceListening(false);
      };
      rec.onerror = () => {
        setIsVoiceListening(false);
        setVoiceFeedback('Could not hear clearly — use manual controls.');
      };
      rec.onend = () => setIsVoiceListening(false);
      rec.start();
    } catch (_) {
      setIsVoiceListening(false);
    }
  };

  const instructions = recipe?.instructions || [];
  const currentStep = instructions[currentStepIdx] || { step_number: 1, instruction: '', timer_seconds: 0 };
  const ingredients = recipe?.ingredients || [];

  // Step Timer State
  const initialTime = currentStep.timer_seconds || 300;
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  // Reset timer when step changes
  useEffect(() => {
    const time = instructions[currentStepIdx]?.timer_seconds || 300;
    setTimeLeft(time);
    setIsRunning(false);
    setIsCompleted(false);
  }, [currentStepIdx, instructions]);

  // Timer countdown loop
  useEffect(() => {
    let interval = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      setIsCompleted(true);
      playBeep();
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  // Audio chime
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1760, audioCtx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.5);
    } catch (e) {}
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if typing inside AI assistant
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'ArrowRight' || e.key === ' ') {
        if (currentStepIdx < instructions.length - 1) {
          setCurrentStepIdx(prev => prev + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentStepIdx > 0) {
          setCurrentStepIdx(prev => prev - 1);
        }
      } else if (e.key === 'Escape') {
        if (isAiChatOpen) setIsAiChatOpen(false);
        else if (isIngredientsOpen) setIsIngredientsOpen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStepIdx, instructions.length, onClose, isAiChatOpen, isIngredientsOpen]);

  const toggleIngredient = (idx) => {
    setCheckedIngredients(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  };

  const progress = instructions.length > 0 ? ((currentStepIdx + 1) / instructions.length) * 100 : 0;
  const ingredientsCheckedCount = Object.values(checkedIngredients).filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-50 bg-[#092433]/98 backdrop-blur-xl flex flex-col justify-between text-[#EDF3F3] p-2 xs:p-3 sm:p-6 md:p-8 animate-fade-in overflow-y-auto">
      
      {/* Top HUD Bar */}
      <div className="max-w-5xl mx-auto w-full flex items-center justify-between border-b border-[#7B9DA5] pb-3 sm:pb-4 gap-2">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#EAA52C] flex items-center justify-center text-[#041A26] shadow-sm shrink-0">
            <ChefHat className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-widest text-[#EAA52C] block truncate">
              Focus Cooking Mode • {recipe.cuisine || 'Gourmet'}
            </span>
            <h2 className="font-serif text-xs xs:text-sm sm:text-lg font-semibold text-[#EDF3F3] tracking-tight truncate max-w-[130px] xs:max-w-[200px] sm:max-w-md md:max-w-xl">
              {recipe.title}
            </h2>
          </div>
        </div>

        {/* Action Controls in Top Bar */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          
          {/* Ingredients Checklist Drawer Button */}
          <button
            onClick={() => setIsIngredientsOpen(!isIngredientsOpen)}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-semibold border transition-colors ${
              isIngredientsOpen
                ? 'bg-[#EAA52C] text-[#041A26] border-[#EAA52C]'
                : 'bg-[#092433] hover:bg-[#2E1B12] text-[#EDF3F3] border-[#7B9DA5]'
            }`}
            title="Toggle Ingredients Checklist"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Ingredients</span>
            <span className="text-[10px] bg-black/30 px-1.5 py-0.2 rounded-full">
              {ingredientsCheckedCount}/{ingredients.length}
            </span>
          </button>

          {/* Voice Read Aloud Button */}
          <button
            type="button"
            onClick={() => speakInstruction()}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-semibold border transition-colors bg-[#092433] hover:bg-[#2E1B12] text-[#EDF3F3] border-[#7B9DA5]"
            title="Read cooking step aloud"
          >
            <Volume2 className="w-3.5 h-3.5 text-[#78A682]" />
            <span className="hidden sm:inline">Speak</span>
          </button>

          {/* Voice Command Button */}
          <button
            type="button"
            onClick={toggleVoiceCommand}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-semibold border transition-colors ${
              isVoiceListening
                ? 'bg-[#B84F48] text-white border-[#B84F48]'
                : 'bg-[#092433] hover:bg-[#2E1B12] text-[#EDF3F3] border-[#7B9DA5]'
            }`}
            title="Voice Commands (Next, Repeat, Start Timer, Pause)"
          >
            {isVoiceListening ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5 text-[#EAA52C]" />}
            <span className="hidden sm:inline">{isVoiceListening ? 'Listening' : 'Voice'}</span>
          </button>

          {/* Ask Chef AI Assistant Button */}
          <button
            onClick={() => setIsAiChatOpen(!isAiChatOpen)}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-semibold border transition-colors ${
              isAiChatOpen
                ? 'bg-[#EAA52C] text-[#041A26] border-[#EAA52C]'
                : 'bg-[#092433] hover:bg-[#2E1B12] text-[#EDF3F3] border-[#EAA52C]/40'
            }`}
            title="Ask Chef AI context questions"
          >
            <Bot className="w-3.5 h-3.5 text-[#EAA52C]" />
            <span className="hidden sm:inline">Ask AI</span>
          </button>

          {/* Exit HUD */}
          <button
            onClick={onClose}
            className="p-1.5 sm:p-2 rounded-xl bg-[#092433] hover:bg-[#B84F48]/20 text-[#567985] hover:text-[#E07A73] border border-[#7B9DA5] hover:border-[#B84F48]/40 transition-colors"
            title="Exit Cooking Mode (Esc)"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* Progress Line */}
      <div className="max-w-5xl mx-auto w-full my-2 sm:my-3">
        <div className="w-full bg-[#092433] h-1.5 rounded-full overflow-hidden border border-[#7B9DA5]">
          <div
            className="bg-[#EAA52C] h-full rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Main Cooking Stage Area */}
      <div className="max-w-4xl mx-auto w-full flex-grow flex flex-col justify-center py-3 sm:py-6 text-center px-2">
        
        {/* Step Badge */}
        <div className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-full bg-[#092433] border border-[#7B9DA5] text-xs font-mono font-semibold tracking-widest text-[#EAA52C] mb-3 sm:mb-5 mx-auto">
          <Sparkles className="w-3 h-3 text-[#EAA52C]" />
          <span>STEP {currentStepIdx + 1} OF {instructions.length}</span>
        </div>

        {voiceFeedback && (
          <div className="mb-3 mx-auto px-3 py-1 rounded-full bg-[#4F8058]/20 border border-[#4F8058]/40 text-[#78A682] text-xs font-mono">
            {voiceFeedback}
          </div>
        )}

        {/* Current Instruction Text */}
        <div className="bg-[#092433] p-5 sm:p-8 rounded-2xl border border-[#7B9DA5] shadow-xl max-w-3xl mx-auto w-full">
          <p className="font-sans text-base xs:text-lg sm:text-2xl md:text-3xl font-medium text-[#EDF3F3] leading-relaxed sm:leading-snug">
            {currentStep.instruction}
          </p>

          {/* Chef Tip Callout */}
          {recipe.chef_tip && (
            <div className="mt-4 pt-4 border-t border-[#7B9DA5] flex items-start gap-2.5 text-left bg-[#092433]/60 p-3 rounded-xl border border-[#7B9DA5]">
              <Lightbulb className="w-4 h-4 text-[#EAA52C] shrink-0 mt-0.5" />
              <div className="text-xs text-[#567985]">
                <strong className="text-[#EAA52C] font-semibold block mb-0.5">Chef's Secret:</strong>
                {recipe.chef_tip}
              </div>
            </div>
          )}
        </div>

        {/* Step Countdown Timer if step has duration */}
        {currentStep.timer_seconds > 0 && (
          <div className="mt-4 sm:mt-6 inline-flex flex-col items-center justify-center p-3.5 sm:p-5 rounded-2xl bg-[#092433] border border-[#7B9DA5] shadow-lg mx-auto">
            <span className="text-[10px] sm:text-xs font-mono font-semibold tracking-wider text-[#567985] uppercase mb-1">
              Step Timer
            </span>

            <div className="text-2xl xs:text-3xl sm:text-5xl font-mono font-bold tracking-wider text-[#EDF3F3] my-0.5 sm:my-1">
              {formatTime(timeLeft)}
            </div>

            <div className="flex items-center gap-2 sm:gap-3 mt-2">
              <button
                onClick={() => {
                  if (isCompleted) {
                    setTimeLeft(initialTime);
                    setIsCompleted(false);
                    setIsRunning(true);
                  } else {
                    setIsRunning(!isRunning);
                  }
                }}
                className={`flex items-center gap-1.5 sm:gap-2 px-4 py-1.5 sm:py-2 rounded-xl font-semibold text-xs uppercase tracking-wider transition-colors shadow-sm ${
                  isRunning 
                    ? 'bg-[#EAA52C] hover:bg-[#EAA52C] text-[#041A26]'
                    : 'bg-[#EAA52C] hover:bg-[#EAA52C] text-[#041A26]'
                }`}
              >
                {isRunning ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{isRunning ? 'Pause' : (isCompleted ? 'Restart' : 'Start Timer')}</span>
              </button>

              <button
                onClick={() => {
                  setIsRunning(false);
                  setIsCompleted(false);
                  setTimeLeft(initialTime);
                }}
                className="p-1.5 sm:p-2 rounded-xl bg-[#2E1B12] hover:bg-[#7B9DA5] text-[#567985] hover:text-[#EDF3F3] border border-[#7B9DA5] transition-colors"
                title="Reset Timer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {isCompleted && (
              <div className="mt-2 flex items-center gap-1.5 text-[#78A682] text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Timer Finished! Proceed to next step.</span>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Floating / Sliding Ingredients Checklist Drawer */}
      {isIngredientsOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-[#092433] border-l border-[#7B9DA5] shadow-2xl p-4 flex flex-col justify-between animate-fade-in">
          <div>
            <div className="flex items-center justify-between border-b border-[#7B9DA5] pb-3">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-[#EAA52C]" />
                <h3 className="font-semibold text-sm text-[#EDF3F3]">Ingredients Checklist</h3>
              </div>
              <button
                onClick={() => setIsIngredientsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#092433] text-[#567985] hover:text-[#EDF3F3]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[11px] text-[#567985] mt-2 mb-3">
              Check off items as you prepare them at your cooking station:
            </p>

            <div className="space-y-2 overflow-y-auto max-h-[70vh] pr-1 no-scrollbar">
              {ingredients.map((ing, idx) => {
                const isChecked = !!checkedIngredients[idx];
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleIngredient(idx)}
                    className={`w-full text-left p-2.5 rounded-xl border flex items-center gap-2.5 transition-colors text-xs ${
                      isChecked
                        ? 'bg-[#4F8058]/15 border-[#4F8058]/40 text-[#567985] line-through'
                        : 'bg-[#092433] border-[#7B9DA5] text-[#EDF3F3] hover:border-[#EAA52C]/50'
                    }`}
                  >
                    {isChecked ? (
                      <CheckCircle2 className="w-4 h-4 text-[#78A682] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[#274A59] shrink-0" />
                    )}
                    <span className="flex-1 min-w-0 truncate">
                      <strong>{ing.quantity} {ing.unit}</strong> {ing.item}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[#7B9DA5] text-center">
            <button
              onClick={() => setIsIngredientsOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[#EAA52C] hover:bg-[#EAA52C] text-[#041A26] font-semibold text-xs transition-colors"
            >
              Resume Cooking
            </button>
          </div>
        </div>
      )}

      {/* Floating AI Assistant Drawer in Cooking Mode */}
      {isAiChatOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] bg-[#092433] border-l border-[#7B9DA5] shadow-2xl p-3 flex flex-col justify-between animate-fade-in">
          <div className="flex items-center justify-between border-b border-[#7B9DA5] pb-2 px-1">
            <span className="text-xs font-semibold text-[#EAA52C] uppercase tracking-wider font-mono">
              Live Cooking AI Assistant
            </span>
            <button
              onClick={() => setIsAiChatOpen(false)}
              className="p-1 rounded-lg hover:bg-[#092433] text-[#567985] hover:text-[#EDF3F3]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="my-2 flex-1">
            <AiRecipeAssistant recipe={recipe} currentStepIdx={currentStepIdx} className="h-full border-0" />
          </div>
        </div>
      )}

      {/* Bottom Navigation HUD Controls */}
      <div className="max-w-5xl mx-auto w-full flex items-center justify-between border-t border-[#7B9DA5] pt-3 sm:pt-4 gap-2">
        <button
          onClick={() => setCurrentStepIdx(prev => Math.max(0, prev - 1))}
          disabled={currentStepIdx === 0}
          className="flex items-center gap-1 sm:gap-2 px-3 xs:px-4 sm:px-6 py-2.5 rounded-xl bg-[#092433] hover:bg-[#2E1B12] border border-[#7B9DA5] disabled:opacity-30 disabled:pointer-events-none text-xs sm:text-sm font-semibold transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden xs:inline">Previous</span>
          <span className="xs:hidden">Prev</span>
        </button>

        <span className="hidden sm:inline-block text-xs font-mono text-[#567985]">
          Tip: Press <kbd className="px-1.5 py-0.5 rounded bg-[#092433] border border-[#7B9DA5] text-[#EDF3F3]">Space</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-[#092433] border border-[#7B9DA5] text-[#EDF3F3]">→</kbd> to advance
        </span>

        {currentStepIdx < instructions.length - 1 ? (
          <button
            onClick={() => setCurrentStepIdx(prev => prev + 1)}
            className="flex items-center gap-1 sm:gap-2 px-4 xs:px-5 sm:px-8 py-2.5 rounded-xl bg-[#EAA52C] hover:bg-[#EAA52C] text-[#041A26] font-semibold text-xs sm:text-sm shadow-sm transition-colors"
          >
            <span>Next Step</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={onClose}
            className="flex items-center gap-1 sm:gap-2 px-4 xs:px-5 sm:px-8 py-2.5 rounded-xl bg-[#4F8058] hover:bg-[#5E9468] text-white font-semibold text-xs sm:text-sm shadow-sm transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Finish Cooking</span>
          </button>
        )}
      </div>

    </div>
  );
}
