import React, { useEffect, useState, useRef } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';
import { telemetryBus } from '../engine/TelemetryBus';

interface CountdownTimerProps {
  initialSeconds: number;
  startedAt?: number;
  isRunning: boolean;
  onTimeUp: () => void;
  onTick?: (remaining: number) => void;
  pendingTasksCount?: number;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  initialSeconds,
  startedAt,
  isRunning,
  onTimeUp,
  onTick,
  pendingTasksCount = 0,
}) => {
  const [remaining, setRemaining] = useState<number>(initialSeconds);
  const stressFiredRef = useRef<boolean>(false);

  useEffect(() => {
    setRemaining(initialSeconds);
    stressFiredRef.current = false;
  }, [initialSeconds]);

  useEffect(() => {
    if (!isRunning) return;

    // Logistics uses the same wall clock as its submission, including during a replay.
    if (startedAt !== undefined) {
      const tick = () => {
        const next = Math.max(0, initialSeconds - Math.floor((Date.now() - startedAt) / 1000));
        setRemaining(next);
        if (next === 0) {
          clearInterval(interval);
          onTimeUp();
        } else if (next <= 60 && !stressFiredRef.current) {
          stressFiredRef.current = true;
          telemetryBus.publish('stress_spike_entered', { remaining_sec: next });
        }
      };
      const interval = setInterval(tick, 1000);
      document.addEventListener('visibilitychange', tick);
      return () => {
        clearInterval(interval);
        document.removeEventListener('visibilitychange', tick);
      };
    }

    const timer = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          onTimeUp();
          return 0;
        }

        const next = prev - 1;
        if (onTick) {
          onTick(next);
        }

        // Stress spike alert when <= 60 seconds
        if (next <= 60 && !stressFiredRef.current) {
          stressFiredRef.current = true;
          telemetryBus.publish('stress_spike_entered', {
            remaining_sec: next,
          });
        }

        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, onTimeUp, onTick, pendingTasksCount, startedAt, initialSeconds]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const isStressState = remaining <= 60 && remaining > 0;

  return (
    <div
      role="timer"
      aria-live="polite"
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 border transition-all ${
        isStressState
          ? 'border-live-red bg-live-red/5 text-live-red font-black animate-pulse shadow-sm'
          : 'border-hairline bg-white text-gray-800 font-bold'
      }`}
    >
      {isStressState ? (
        <AlertTriangle className="w-4 h-4 text-live-red animate-bounce" />
      ) : (
        <Clock className="w-4 h-4 text-muted-gray" />
      )}

      <span className="tabular-nums text-sm tracking-wider">
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </span>

      {isStressState && (
        <span className="badge-live-red text-xs py-0 px-1.5 ml-1">
          GIỜ G
        </span>
      )}
    </div>
  );
};

export default CountdownTimer;

