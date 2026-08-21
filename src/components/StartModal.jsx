export default function StartModal({ onStart }) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-sky-900/30 px-4">
      <div className="modal-pop w-full max-w-xl rounded-[2rem] border-8 border-white bg-gradient-to-b from-sky-100 to-lime-100 p-6 text-center shadow-2xl sm:p-10">
        <p className="text-6xl" aria-hidden="true">
          👧⭐💎
        </p>
        <h2 className="mt-3 text-3xl font-bold text-sky-700 sm:text-5xl">
          As Pequenas Exploradoras
        </h2>
        <p className="mt-4 text-lg text-sky-900 sm:text-2xl">
          Pegue as estrelas e os diamantes! Fuja das aranhas! 🕷️
        </p>
        <p className="mt-2 text-base text-sky-800 sm:text-xl">
          Use os botões grandes ou as setas do teclado.
        </p>
        <button
          type="button"
          onClick={onStart}
          className="mt-8 min-h-16 w-full rounded-full bg-amber-300 px-6 py-4 text-2xl font-bold text-amber-950 shadow-lg ring-4 ring-white transition hover:bg-amber-200 active:scale-95 sm:text-3xl"
        >
          Começar! 🚀
        </button>
      </div>
    </div>
  );
}
