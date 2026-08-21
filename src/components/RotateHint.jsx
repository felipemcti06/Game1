export default function RotateHint() {
  return (
    <div className="fixed inset-0 z-50 hidden flex-col items-center justify-center bg-sky-400 px-6 text-center portrait:flex">
      <p className="text-7xl" aria-hidden="true">
        📱
      </p>
      <h2 className="mt-4 text-3xl font-bold text-white drop-shadow">
        Vire o tablet de ladinho!
      </h2>
      <p className="mt-3 max-w-md text-xl text-sky-50">
        O jogo fica mais fácil e divertido na horizontal.
      </p>
    </div>
  );
}
