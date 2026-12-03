export const WrongLayoutBanner = ({ onEmulate }: { onEmulate: () => void }) => (
  <div role="alert" className="fade-in flex items-center justify-between gap-4 rounded bg-sub-alt px-4 py-3 text-sm">
    <span>
      Your keyboard is typing Latin letters. Switch your OS keyboard to <b>Arabic (101)</b>, or emulate the Arabic
      layout on this keyboard.
    </span>
    <button
      type="button"
      className="shrink-0 rounded bg-main px-3 py-1 text-bg focus-visible:outline-2 focus-visible:outline-main focus-visible:outline-offset-2"
      onClick={(e) => {
        onEmulate();
        e.currentTarget.blur();
      }}
    >
      emulate Arabic
    </button>
  </div>
);
