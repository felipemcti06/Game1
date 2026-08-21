export default function GameOverModal({ score, onRestart }) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-sky-900/45 px-4 backdrop-blur-[2px]">
      <div className="modal-pop w-full max-w-lg rounded-[2rem] border-8 border-white bg-gradient-to-b from-amber-100 to-rose-100 p-6 text-center shadow-2xl sm:p-10">
        <p className="text-6xl" aria-hidden="true">
          😢
        </p>
        <h2 className="mt-2 text-4xl font-bold text-rose-600 sm:text-5xl">Fim de Jogo</h2>
        <p className="mt-4 text-xl text-sky-900 sm:text-2xl">Você fez</p>
        <p className="text-6xl font-bold text-amber-500 sm:text-7xl">{score}</p>
        <p className="text-xl text-sky-900 sm:text-2xl">pontos!</p>
        <button
          type="button"
          onClick={onRestart}
          className="mt-8 min-h-16 w-full rounded-full bg-lime-400 px-6 py-4 text-2xl font-bold text-lime-950 shadow-lg ring-4 ring-white transition hover:bg-lime-300 active:scale-95 sm:text-3xl"
        >
          Jogar de novo 🔁
        </button>
      </div>
    </div>
  );
}
