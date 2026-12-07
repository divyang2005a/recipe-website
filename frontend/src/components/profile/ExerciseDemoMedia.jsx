import React, { useEffect, useState } from 'react';
import { Dumbbell, Maximize2, Pause, Play, ShieldAlert, X } from 'lucide-react';

/**
 * Clean fallback illustration rendered when an exercise lacks a verified image
 * or fails to load — never shows a broken icon or unrelated random photo.
 */
function ExerciseFallbackIllustration({ name, muscleGroup, colors }) {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-3 text-center"
      style={{ backgroundColor: colors.bg, color: colors.secondaryText }}
    >
      <div
        className="flex h-10 w-10 items-center justify-center rounded-xl"
        style={{ backgroundColor: `${colors.primary}20`, color: colors.primary }}
      >
        <Dumbbell size={20} />
      </div>
      <span className="line-clamp-1 text-[11px] font-bold" style={{ color: colors.text }}>
        {name}
      </span>
      <span className="text-[10px]" style={{ color: colors.secondaryText }}>
        {muscleGroup || 'Gym Exercise'}
      </span>
    </div>
  );
}

/**
 * Thumbnail / Card demonstration media with lazy loading, loading placeholder,
 * Start↔Peak posture preview on hover, fallback handling, and click-to-enlarge.
 */
export function ExerciseDemoThumb({
  exercise,
  colors,
  onOpenModal,
  className = 'h-24 w-24 sm:h-28 sm:w-32'
}) {
  const media = exercise?.media || {};
  const frames = media.frames && media.frames.length > 0 ? media.frames : [];
  const [frameIdx, setFrameIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setErrored(false);
    setFrameIdx(0);
  }, [exercise?.name]);

  useEffect(() => {
    if (!isHovered || frames.length < 2) return;
    const id = setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % frames.length);
    }, 950);
    return () => clearInterval(id);
  }, [isHovered, frames.length]);

  const activeSrc = frames[frameIdx] || media.primaryImage;
  const showFallback = !media.hasVerifiedMedia || !activeSrc || errored;

  return (
    <button
      type="button"
      onClick={() => onOpenModal && onOpenModal(exercise)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setFrameIdx(0);
      }}
      aria-label={`View demonstration for ${exercise?.name}`}
      className={`group relative shrink-0 overflow-hidden rounded-xl border text-left transition-transform hover:scale-[1.02] ${className}`}
      style={{ borderColor: colors.cardBorder, backgroundColor: colors.bg }}
    >
      {showFallback ? (
        <ExerciseFallbackIllustration
          name={exercise?.name}
          muscleGroup={exercise?.muscleGroup}
          colors={colors}
        />
      ) : (
        <>
          {!loaded && (
            <div
              className="absolute inset-0 animate-pulse"
              style={{ backgroundColor: `${colors.primary}18` }}
            />
          )}
          <img
            src={activeSrc}
            alt={`${exercise?.name} exercise demonstration`}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={() => setErrored(true)}
            className={`h-full w-full object-cover transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          />
          <span
            className="absolute bottom-1.5 right-1.5 flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-bold text-white opacity-90 transition-opacity group-hover:opacity-100"
            style={{ backgroundColor: 'rgba(0,0,0,0.68)' }}
          >
            <Maximize2 size={10} /> Demo
          </span>
          {frames.length > 1 && (
            <span
              className="absolute left-1.5 top-1.5 rounded px-1.5 py-0.5 text-[9px] font-bold text-white"
              style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
            >
              {frameIdx === 0 ? 'Start' : 'Peak'}
            </span>
          )}
        </>
      )}
    </button>
  );
}

/**
 * Full enlarged demonstration modal with animated Start ↔ Peak movement playback,
 * posture phase selector, equipment, target muscles, and form/safety guidance.
 */
export function ExerciseDemoModal({ exercise, colors, onClose }) {
  const media = exercise?.media || {};
  const frames = media.frames && media.frames.length > 0 ? media.frames : [];
  const [frameIdx, setFrameIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setFrameIdx(0);
    setErrored(false);
    setIsPlaying(true);
  }, [exercise?.name]);

  useEffect(() => {
    if (!isPlaying || frames.length < 2) return;
    const id = setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % frames.length);
    }, 1150);
    return () => clearInterval(id);
  }, [isPlaying, frames.length]);

  if (!exercise) return null;

  const activeSrc = frames[frameIdx] || media.primaryImage;
  const showFallback = !media.hasVerifiedMedia || !activeSrc || errored;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border p-5 sm:p-6 space-y-4"
        style={{ backgroundColor: colors.card, borderColor: colors.cardBorder, color: colors.text }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: colors.primary }}>
              {exercise.muscleGroup} • {exercise.difficulty || 'Gym Exercise'}
            </p>
            <h3 className="mt-0.5 text-lg font-extrabold sm:text-xl">{exercise.name}</h3>
            <p className="mt-0.5 text-xs" style={{ color: colors.secondaryText }}>
              Target: {exercise.targetMuscle}
              {exercise.secondaryMuscles?.length > 0 ? ` • Secondary: ${exercise.secondaryMuscles.join(', ')}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close demonstration"
            className="rounded-xl border p-2"
            style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Large Demonstration Viewer */}
        <div
          className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border"
          style={{ borderColor: colors.cardBorder, backgroundColor: colors.bg }}
        >
          {showFallback ? (
            <ExerciseFallbackIllustration
              name={exercise.name}
              muscleGroup={exercise.muscleGroup}
              colors={colors}
            />
          ) : (
            <>
              <img
                src={activeSrc}
                alt={`${exercise.name} full demonstration`}
                onError={() => setErrored(true)}
                className="h-full w-full object-contain"
              />
              {frames.length > 1 && (
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {frames.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setIsPlaying(false);
                          setFrameIdx(i);
                        }}
                        className="rounded-lg px-2.5 py-1 text-[11px] font-bold text-white transition-opacity"
                        style={{
                          backgroundColor: frameIdx === i ? colors.primary : 'rgba(0,0,0,0.65)'
                        }}
                      >
                        {i === 0 ? '1. Start Position' : '2. Peak Movement'}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold text-white"
                    style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
                  >
                    {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                    {isPlaying ? 'Pause' : 'Animate'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Quick Specs */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-xl border p-2.5" style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder }}>
            <span className="text-[10px] font-bold uppercase" style={{ color: colors.secondaryText }}>Equipment</span>
            <p className="mt-0.5 font-bold">{exercise.equipment}</p>
          </div>
          <div className="rounded-xl border p-2.5" style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder }}>
            <span className="text-[10px] font-bold uppercase" style={{ color: colors.secondaryText }}>Sets & Reps</span>
            <p className="mt-0.5 font-bold">{exercise.sets} × {exercise.reps}</p>
          </div>
          <div className="rounded-xl border p-2.5" style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder }}>
            <span className="text-[10px] font-bold uppercase" style={{ color: colors.secondaryText }}>Rest Time</span>
            <p className="mt-0.5 font-bold">{exercise.rest}</p>
          </div>
        </div>

        {/* Instructions, Posture, Breathing & Form Tips */}
        <div className="space-y-3 rounded-xl border p-4 text-xs" style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder }}>
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: colors.primary }}>
              Starting Position & Step-by-Step Execution
            </p>
            <p className="mt-1 leading-relaxed">{exercise.instructions}</p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-lg border p-2.5" style={{ borderColor: colors.cardBorder, backgroundColor: colors.card }}>
              <p className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: colors.primary }}>
                Posture Cue
              </p>
              <p className="mt-0.5 text-[11px]" style={{ color: colors.secondaryText }}>
                Keep spine neutral, shoulders packed away from ears, and control both lifting and lowering phases.
              </p>
            </div>
            <div className="rounded-lg border p-2.5" style={{ borderColor: colors.cardBorder, backgroundColor: colors.card }}>
              <p className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: colors.primary }}>
                Breathing Technique
              </p>
              <p className="mt-0.5 text-[11px]" style={{ color: colors.secondaryText }}>
                Inhale during the controlled lowering/stretch phase; exhale smoothly as you press, pull, or extend.
              </p>
            </div>
          </div>

          {exercise.commonMistakes?.length > 0 && (
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: colors.secondaryText }}>
                Common Mistakes to Avoid
              </p>
              <ul className="mt-1 space-y-0.5" style={{ color: colors.secondaryText }}>
                {exercise.commonMistakes.map((m, idx) => (
                  <li key={idx}>• {m}</li>
                ))}
              </ul>
            </div>
          )}

          {exercise.safetyTips?.length > 0 && (
            <div className="flex items-start gap-2 pt-1">
              <ShieldAlert size={14} className="shrink-0 mt-0.5" style={{ color: colors.primary }} />
              <p style={{ color: colors.secondaryText }}>
                <strong style={{ color: colors.text }}>Safety Tip:</strong> {exercise.safetyTips.join(' • ')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
