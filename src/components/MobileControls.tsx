import React, { useRef, useState, useEffect } from 'react';
import { ArrowUp, Target, Smile } from 'lucide-react';

interface Props {
  currentMode: string;
  onMove: (x: number, y: number) => void;
  onJump: (jump: boolean) => void;
  onShoot: (shoot: boolean) => void;
  onOpenEmotes: () => void;
}

export const MobileControls: React.FC<Props> = ({
  currentMode,
  onMove,
  onJump,
  onShoot,
  onOpenEmotes,
}) => {
  const joystickRef = useRef<HTMLDivElement>(null);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const touchIdRef = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (touchIdRef.current !== null) return;
    const touch = e.changedTouches[0];
    touchIdRef.current = touch.identifier;
    setIsDragging(true);
    updateKnob(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === touchIdRef.current) {
        updateKnob(touch.clientX, touch.clientY);
        break;
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touchIdRef.current) {
        touchIdRef.current = null;
        setIsDragging(false);
        setKnobPos({ x: 0, y: 0 });
        onMove(0, 0);
        break;
      }
    }
  };

  const updateKnob = (clientX: number, clientY: number) => {
    if (!joystickRef.current) return;
    const rect = joystickRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const maxRadius = rect.width / 2;

    const dist = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx);

    const clampedDist = Math.min(dist, maxRadius);
    const knobX = Math.cos(angle) * clampedDist;
    const knobY = Math.sin(angle) * clampedDist;

    setKnobPos({ x: knobX, y: knobY });

    // Normalized vector -1 to 1
    const normX = knobX / maxRadius;
    const normY = knobY / maxRadius;
    onMove(normX, -normY);
  };

  return (
    <div className="absolute inset-0 pointer-events-none z-30 select-none overflow-hidden">
      {/* Virtual Joystick (Bottom Left) */}
      <div
        ref={joystickRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className="pointer-events-auto absolute bottom-6 left-6 w-32 h-32 rounded-full bg-[#0f172a]/70 backdrop-blur-md border-3 border-white/30 flex items-center justify-center shadow-2xl active:border-yellow-400"
      >
        <div
          style={{
            transform: `translate(${knobPos.x}px, ${knobPos.y}px)`,
          }}
          className="w-14 h-14 rounded-full bg-yellow-400 border-2 border-white shadow-[0_3px_0_#ca8a04]"
        />
      </div>

      {/* Action Buttons (Bottom Right) */}
      <div className="pointer-events-auto absolute bottom-6 right-6 flex items-end gap-3">
        {/* Emotes quick button */}
        <button
          onClick={onOpenEmotes}
          className="w-12 h-12 rounded-2xl bg-[#0f172a]/85 backdrop-blur-md border-2 border-white/20 text-white flex items-center justify-center active:translate-y-[2px] shadow-lg cursor-pointer"
        >
          <Smile className="w-6 h-6 text-yellow-400" />
        </button>

        {/* Shoot / Attack Button (Laser Arena mode) */}
        {currentMode === 'arena' && (
          <button
            onTouchStart={() => onShoot(true)}
            onTouchEnd={() => onShoot(false)}
            onClick={() => onShoot(true)}
            className="w-16 h-16 rounded-3xl bg-rose-500 hover:bg-rose-400 text-white flex items-center justify-center shadow-[0_4px_0_#9f1239] active:translate-y-[2px] active:shadow-none border-2 border-white cursor-pointer font-black"
          >
            <Target className="w-8 h-8 animate-pulse" />
          </button>
        )}

        {/* Jump Button */}
        <button
          onTouchStart={() => onJump(true)}
          onTouchEnd={() => onJump(false)}
          onClick={() => onJump(true)}
          className="w-16 h-16 rounded-3xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 flex items-center justify-center shadow-[0_4px_0_#ca8a04] active:translate-y-[2px] active:shadow-none border-2 border-white cursor-pointer font-black"
        >
          <ArrowUp className="w-8 h-8 stroke-[3]" />
        </button>
      </div>
    </div>
  );
};
