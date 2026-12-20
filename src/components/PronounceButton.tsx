import type { MouseEvent, PointerEvent } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  expandAnatomicalAbbreviations,
  usePronunciation,
} from '../utils/pronunciation';

export interface PronounceButtonProps {
  /** Okutulacak Latince anatomik terim */
  text: string | null | undefined;
  /** Buton boyutu: 'xs' (sınav içi), 'sm' (masaüstü/açık panel), 'md' (mobil alt şerit 32–36px) */
  size?: 'xs' | 'sm' | 'md';
  /** Opsiyonel renk vurgusu (sistem temasına uyum için) */
  tone?: 'sky' | 'rose' | 'teal' | 'amber';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<PronounceButtonProps['size']>, string> = {
  xs: 'h-6 w-6 rounded-md',
  sm: 'h-7 w-7 rounded-lg',
  md: 'h-8 w-8 rounded-xl sm:h-9 sm:w-9',
};

const ICON_CLASSES: Record<NonNullable<PronounceButtonProps['size']>, string> = {
  xs: 'h-3.5 w-3.5',
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
};

const IDLE_TONE_CLASSES: Record<
  NonNullable<PronounceButtonProps['tone']>,
  string
> = {
  sky: 'border-sky-500/25 bg-sky-500/10 text-sky-300/90 hover:border-sky-400/55 hover:bg-sky-500/20 hover:text-sky-100',
  rose: 'border-rose-500/25 bg-rose-500/10 text-rose-300/90 hover:border-rose-400/55 hover:bg-rose-500/20 hover:text-rose-100',
  teal: 'border-teal-500/25 bg-teal-500/10 text-teal-300/90 hover:border-teal-400/55 hover:bg-teal-500/20 hover:text-teal-100',
  amber:
    'border-amber-500/30 bg-amber-500/10 text-amber-300/95 hover:border-amber-400/60 hover:bg-amber-500/20 hover:text-amber-100',
};

export function PronounceButton({
  text,
  size = 'sm',
  tone = 'sky',
  className = '',
}: PronounceButtonProps) {
  const { isSupported, speak, isSpeakingText } = usePronunciation();

  if (!isSupported || !text) return null;
  const cleaned = expandAnatomicalAbbreviations(text);
  if (!cleaned) return null;

  const active = isSpeakingText(text);

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    speak(text);
  };

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      aria-label={active ? 'Telaffuzu durdur' : 'Latince telaffuzu dinle'}
      aria-pressed={active}
      title={active ? 'Telaffuzu durdur' : 'Latince okunuşunu dinle'}
      className={`inline-flex shrink-0 items-center justify-center border transition-all ${SIZE_CLASSES[size]} ${
        active
          ? 'animate-pulse border-cyan-400/80 bg-cyan-500/25 text-cyan-100 shadow-[0_0_12px_rgba(34,211,238,0.28)]'
          : IDLE_TONE_CLASSES[tone]
      } ${className}`}
    >
      {active ? (
        <VolumeX className={ICON_CLASSES[size]} />
      ) : (
        <Volume2 className={ICON_CLASSES[size]} />
      )}
    </button>
  );
}
