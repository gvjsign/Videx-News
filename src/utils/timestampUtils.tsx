import React from 'react';
import { Play } from 'lucide-react';

/**
 * Parses timestamp string like "1:23", "01:23", "1:05:30", "[02:45]" into total seconds.
 */
export function parseTimestampToSeconds(timeStr: string): number {
  if (!timeStr) return 0;
  // Strip enclosing brackets or parentheses
  const cleanStr = timeStr.replace(/[()[\]]/g, '').trim();
  const parts = cleanStr.split(':').map((part) => parseInt(part, 10));

  if (parts.some((p) => isNaN(p))) return 0;

  if (parts.length === 2) {
    const [minutes, seconds] = parts;
    return (minutes || 0) * 60 + (seconds || 0);
  } else if (parts.length === 3) {
    const [hours, minutes, seconds] = parts;
    return (hours || 0) * 3600 + (minutes || 0) * 60 + (seconds || 0);
  }
  return 0;
}

/**
 * Formats seconds into "M:SS" or "H:MM:SS"
 */
export function formatSecondsToTimestamp(totalSeconds: number): string {
  if (isNaN(totalSeconds) || totalSeconds < 0) return '0:00';
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export interface KeyMoment {
  timeStr: string;
  seconds: number;
  label: string;
}

/**
 * Regex matching standard video timestamps:
 * - H:MM:SS or HH:MM:SS (e.g. 1:23:45, 01:23:45)
 * - M:SS or MM:SS (e.g. 0:45, 1:30, 12:45)
 */
export const TIMESTAMP_REGEX = /\b((?:[0-9]{1,2}:)?[0-5]?[0-9]:[0-5][0-9])\b/g;

/**
 * Extracts structured key moments / chapters from a description text.
 */
export function extractKeyMomentsFromDescription(description: string): KeyMoment[] {
  if (!description) return [];

  const lines = description.split('\n');
  const moments: KeyMoment[] = [];
  const seenSeconds = new Set<number>();

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Reset regex index
    TIMESTAMP_REGEX.lastIndex = 0;
    const match = TIMESTAMP_REGEX.exec(line);

    if (match) {
      const timeStr = match[1];
      const seconds = parseTimestampToSeconds(timeStr);

      if (!seenSeconds.has(seconds)) {
        seenSeconds.add(seconds);

        // Clean label by removing the timestamp, dashes, brackets, colons
        let label = line
          .replace(timeStr, '')
          .replace(/^[()[\]\s\-–—:•|]+/, '')
          .replace(/[()[\]\s\-–—:•|]+$/, '')
          .trim();

        if (!label) {
          label = `Key moment at ${timeStr}`;
        }

        moments.push({
          timeStr,
          seconds,
          label,
        });
      }
    }
  }

  // Sort chronologically by timestamp in seconds
  return moments.sort((a, b) => a.seconds - b.seconds);
}

interface TimestampTextProps {
  text: string;
  onTimestampClick: (seconds: number, timeStr: string) => void;
  className?: string;
}

/**
 * React Component that renders text with inline clickable timestamps.
 */
export const TimestampedText: React.FC<TimestampTextProps> = ({
  text,
  onTimestampClick,
  className = '',
}) => {
  if (!text) return null;

  // Split text by timestamp regex while preserving delimiters
  // Using parentheses in split pattern keeps the matched delimiters in the resulting array
  const splitRegex = /(\b(?:[0-9]{1,2}:)?[0-5]?[0-9]:[0-5][0-9]\b)/g;
  const parts = text.split(splitRegex);

  return (
    <span className={className}>
      {parts.map((part, index) => {
        // Test if this segment is a valid timestamp
        const isTimestamp = /^(?:[0-9]{1,2}:)?[0-5]?[0-9]:[0-5][0-9]$/.test(part);

        if (isTimestamp) {
          const seconds = parseTimestampToSeconds(part);
          return (
            <button
              key={index}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTimestampClick(seconds, part);
              }}
              className="inline-flex items-center gap-1 font-mono font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 px-1.5 py-0.5 rounded-md text-[0.95em] transition-all cursor-pointer mx-0.5 border border-blue-200/60 dark:border-blue-800/60 active:scale-95 shadow-2xs"
              title={`Jump to ${part} in video`}
            >
              <Play className="w-2.5 h-2.5 fill-current shrink-0" />
              <span>{part}</span>
            </button>
          );
        }

        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </span>
  );
};
