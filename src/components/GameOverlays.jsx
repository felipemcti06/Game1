import HUD from '../components/HUD.jsx';
import TouchControls from '../components/TouchControls.jsx';
import GameOverModal from '../components/GameOverModal.jsx';
import StartModal from '../components/StartModal.jsx';
import RotateHint from '../components/RotateHint.jsx';

export default function GameOverlays({
  score,
  lives,
  phase,
  leftPressed,
  rightPressed,
  onHoldLeft,
  onHoldRight,
  onStart,
  onRestart,
}) {
  return (
    <>
      <HUD score={score} lives={lives} />
      <TouchControls
        leftPressed={leftPressed}
        rightPressed={rightPressed}
        onHoldLeft={onHoldLeft}
        onHoldRight={onHoldRight}
        disabled={phase !== 'playing'}
      />
      {phase === 'start' && <StartModal onStart={onStart} />}
      {phase === 'over' && <GameOverModal score={score} onRestart={onRestart} />}
      <RotateHint />
    </>
  );
}
