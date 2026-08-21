const HEARTS = ['❤️', '❤️', '❤️'];

export default function HUD({ score, lives }) {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-3 px-4 pt-[max(0.6rem,env(safe-area-inset-top))] sm:px-6">
      <div className="rounded-2xl bg-white/55 px-3 py-2 shadow-md backdrop-blur-sm">
        <p className="text-xs font-semibold tracking-wide text-sky-800 sm:text-sm">
          PONTOS
        </p>
        <p className="text-2xl font-bold leading-none text-amber-600 sm:text-3xl">
          {score}
        </p>
      </div>

      <h1 className="hidden text-center text-lg font-bold text-white drop-shadow-md sm:block md:text-2xl">
        ⭐ As Pequenas Exploradoras ⭐
      </h1>

      <div className="rounded-2xl bg-white/55 px-3 py-2 shadow-md backdrop-blur-sm">
        <p className="text-right text-xs font-semibold tracking-wide text-sky-800 sm:text-sm">
          VIDAS
        </p>
        <p className="text-2xl leading-none sm:text-3xl">
          {HEARTS.map((heart, index) => (
            <span
              key={heart + index}
              className={index < lives ? 'heart-beat inline-block' : 'opacity-25 grayscale'}
            >
              {heart}
            </span>
          ))}
        </p>
      </div>
    </header>
  );
}
