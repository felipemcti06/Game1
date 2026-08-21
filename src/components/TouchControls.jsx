export default function TouchControls({
  leftPressed,
  rightPressed,
  onHoldLeft,
  onHoldRight,
  disabled,
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <ThumbButton
        side="left"
        label="⬅️"
        ariaLabel="Mover para a esquerda"
        pressed={leftPressed}
        disabled={disabled}
        onHold={onHoldLeft}
      />
      <ThumbButton
        side="right"
        label="➡️"
        ariaLabel="Mover para a direita"
        pressed={rightPressed}
        disabled={disabled}
        onHold={onHoldRight}
      />
    </div>
  );
}

function ThumbButton({ side, label, ariaLabel, pressed, disabled, onHold }) {
  const sideClass =
    side === 'left'
      ? 'left-[max(0.75rem,env(safe-area-inset-left))]'
      : 'right-[max(0.75rem,env(safe-area-inset-right))]';

  const handlePointerDown = (event) => {
    if (disabled) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    onHold(true);
  };

  const handlePointerUp = () => onHold(false);

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      disabled={disabled}
      className={`btn-thumb pointer-events-auto absolute bottom-[max(12%,env(safe-area-inset-bottom)+2rem)] ${sideClass} flex h-[min(22vw,10.5rem)] w-[min(22vw,10.5rem)] items-center justify-center rounded-full border-4 border-white/80 bg-white/35 text-5xl shadow-xl backdrop-blur-[2px] sm:text-6xl ${
        pressed ? 'is-pressed' : ''
      } ${disabled ? 'opacity-40' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={(event) => event.preventDefault()}
    >
      <span aria-hidden="true">{label}</span>
    </button>
  );
}
