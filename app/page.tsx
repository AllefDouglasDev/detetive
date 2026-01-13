"use client";

import { useState, useEffect, useCallback } from "react";

type ItemState = "none" | "eliminated" | "maybe" | "confirmed";

interface GameState {
  suspects: Record<string, ItemState>;
  locations: Record<string, ItemState>;
  weapons: Record<string, ItemState>;
}

interface SectionsState {
  suspects: boolean;
  locations: boolean;
  weapons: boolean;
  characters: boolean;
}

const SUSPECTS = [
  "🦚 Sra. Peacock",
  "💃 Srta. Scarlet",
  "👩‍🍳 Mrs. White",
  "🧑‍🌾 Reverendo Green",
  "🎓 Professor Plum",
  "🎖️ Coronel Mostarda",
].sort((a, b) => a.slice(2).localeCompare(b.slice(2)));

const LOCATIONS = [
  "📚 Biblioteca",
  "🍳 Cozinha",
  "🚪 Entrada",
  "✍️ Escritório",
  "🌿 Jardim de Inverno",
  "🍽️ Sala de Jantar",
  "🛋️ Sala de Estar",
  "🎲 Sala de Jogos",
  "🎹 Salão de Música",
].sort((a, b) => a.slice(2).localeCompare(b.slice(2)));

const WEAPONS = [
  "🔧 Chave Inglesa",
  "🕯️ Castiçal",
  "🔫 Revólver",
  "🔪 Faca",
  "🪢 Corda",
  "🪈 Cano de Chumbo",
].sort((a, b) => a.slice(2).localeCompare(b.slice(2)));

const STORAGE_KEY = "clue-state";
const SECTIONS_KEY = "clue-sections";

// Mapeamento das imagens dos personagens
const CHARACTER_IMAGES: Record<string, string> = {
  "🎓 Professor Plum": "/plum.jpg",
  "🧑‍🌾 Reverendo Green": "/green.jpg",
  "🎖️ Coronel Mostarda": "/mustarda.jpg",
  "💃 Srta. Scarlet": "/scarlet.jpg",
  "👩‍🍳 Mrs. White": "/white.jpg",
  "🦚 Sra. Peacock": "/peacock.jpg",
};

function createInitialState(): GameState {
  const createItems = (items: string[]): Record<string, ItemState> =>
    items.reduce((acc, item) => ({ ...acc, [item]: "none" }), {});

  return {
    suspects: createItems(SUSPECTS),
    locations: createItems(LOCATIONS),
    weapons: createItems(WEAPONS),
  };
}

function cycleState(current: ItemState): ItemState {
  const cycle: Record<ItemState, ItemState> = {
    none: "eliminated",
    eliminated: "maybe",
    maybe: "confirmed",
    confirmed: "none",
  };
  return cycle[current];
}

function StateIcon({ state }: { state: ItemState }) {
  if (state === "eliminated") {
    return (
      <svg
        className="w-5 h-5 text-red-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={3}
          d="M6 18L18 6M6 6l12 12"
        />
      </svg>
    );
  }
  if (state === "maybe") {
    return (
      <svg
        className="w-5 h-5 text-yellow-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={3}
          d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01"
        />
      </svg>
    );
  }
  if (state === "confirmed") {
    return (
      <svg
        className="w-5 h-5 text-green-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={3}
          d="M5 13l4 4L19 7"
        />
      </svg>
    );
  }
  return <div className="w-5 h-5" />;
}

function ItemRow({
  name,
  state,
  onClick,
}: {
  name: string;
  state: ItemState;
  onClick: () => void;
}) {
  const bgClass =
    state === "eliminated"
      ? "bg-red-900/50"
      : state === "maybe"
      ? "bg-yellow-700/40"
      : state === "confirmed"
      ? "bg-green-800/50"
      : "bg-[var(--clue-light)]/30";

  const textClass = state === "eliminated" ? "line-through opacity-60" : "";

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg ${bgClass}
        transition-all duration-200 active:scale-[0.98] touch-manipulation`}
    >
      <span className={`text-2xl font-[family-name:var(--font-inter)] ${textClass}`}>{name}</span>
      <StateIcon state={state} />
    </button>
  );
}

function Section({
  title,
  icon,
  items,
  states,
  isOpen,
  onToggle,
  onItemClick,
}: {
  title: string;
  icon: string;
  items: string[];
  states: Record<string, ItemState>;
  isOpen: boolean;
  onToggle: () => void;
  onItemClick: (item: string) => void;
}) {
  return (
    <div className="rounded-xl overflow-hidden bg-[var(--clue-darker)]/50 border border-[var(--clue-light)]/30">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-3 bg-[var(--clue-light)]/20
          active:bg-[var(--clue-light)]/30 transition-colors touch-manipulation"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{icon}</span>
          <span className="text-3xl font-bold tracking-wide">{title}</span>
        </div>
        <svg
          className={`w-6 h-6 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      <div
        className={`transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
        } overflow-hidden`}
      >
        <div className="p-3 space-y-2">
          {items.map((item) => (
            <ItemRow
              key={item}
              name={item}
              state={states[item]}
              onClick={() => onItemClick(item)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CharacterCard({ suspect }: { suspect: string }) {
  const imageSrc = CHARACTER_IMAGES[suspect];
  if (!imageSrc) return null;

  return (
    <div className="flex flex-col items-center">
      <div className="w-24 h-32 rounded-lg overflow-hidden border-2 border-[var(--clue-gold)]/50">
        <img
          src={imageSrc}
          alt={suspect}
          className="w-full h-full object-cover object-top"
        />
      </div>
      <span className="mt-2 text-lg font-[family-name:var(--font-inter)] text-center">
        {suspect}
      </span>
    </div>
  );
}

function CharactersSection({
  isOpen,
  onToggle,
}: {
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="rounded-xl overflow-hidden bg-[var(--clue-darker)]/50 border border-[var(--clue-light)]/30">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-3 bg-[var(--clue-light)]/20
          active:bg-[var(--clue-light)]/30 transition-colors touch-manipulation"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">🎭</span>
          <span className="text-3xl font-bold tracking-wide">Personagens</span>
        </div>
        <svg
          className={`w-6 h-6 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      <div
        className={`transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
        } overflow-hidden`}
      >
        <div className="p-4 grid grid-cols-3 gap-4">
          {SUSPECTS.map((suspect) => (
            <CharacterCard key={suspect} suspect={suspect} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [gameState, setGameState] = useState<GameState>(createInitialState);
  const [sections, setSections] = useState<SectionsState>({
    suspects: true,
    locations: true,
    weapons: true,
    characters: false,
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    const savedState = localStorage.getItem(STORAGE_KEY);
    const savedSections = localStorage.getItem(SECTIONS_KEY);

    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        // Verifica se os dados salvos correspondem aos nomes atuais
        const isValid = SUSPECTS.every((key) => key in (parsed.suspects || {}));

        if (isValid) {
          setGameState(parsed);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }

    if (savedSections) {
      try {
        setSections(JSON.parse(savedSections));
      } catch {
        localStorage.removeItem(SECTIONS_KEY);
      }
    }

    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    }
  }, [gameState, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(SECTIONS_KEY, JSON.stringify(sections));
    }
  }, [sections, isLoaded]);

  const handleItemClick = useCallback(
    (category: keyof GameState, item: string) => {
      setGameState((prev) => ({
        ...prev,
        [category]: {
          ...prev[category],
          [item]: cycleState(prev[category][item]),
        },
      }));
    },
    []
  );

  const handleSectionToggle = useCallback((section: keyof SectionsState) => {
    setSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  }, []);

  const handleReset = useCallback(() => {
    setGameState(createInitialState());
    setSections({ suspects: true, locations: true, weapons: true, characters: false });
    setShowResetConfirm(false);
  }, []);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl animate-pulse">Carregando...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen pb-24">
      <header className="sticky top-0 z-10 bg-[var(--clue-darker)] border-b border-[var(--clue-light)]/30 px-4 py-3">
        <h1 className="text-6xl font-bold text-center tracking-wider title-shadow">
          Clue
        </h1>
        <p className="text-center text-xl opacity-70">Detetive</p>
      </header>

      <div className="p-4 space-y-4">
        <Section
          title="Suspeitos"
          icon="🕵️"
          items={SUSPECTS}
          states={gameState.suspects}
          isOpen={sections.suspects}
          onToggle={() => handleSectionToggle("suspects")}
          onItemClick={(item) => handleItemClick("suspects", item)}
        />

        <Section
          title="Lugares"
          icon="🏠"
          items={LOCATIONS}
          states={gameState.locations}
          isOpen={sections.locations}
          onToggle={() => handleSectionToggle("locations")}
          onItemClick={(item) => handleItemClick("locations", item)}
        />

        <Section
          title="Armas"
          icon="🔪"
          items={WEAPONS}
          states={gameState.weapons}
          isOpen={sections.weapons}
          onToggle={() => handleSectionToggle("weapons")}
          onItemClick={(item) => handleItemClick("weapons", item)}
        />

        <CharactersSection
          isOpen={sections.characters}
          onToggle={() => handleSectionToggle("characters")}
        />
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[var(--clue-darker)] via-[var(--clue-darker)] to-transparent pt-8">
        {showResetConfirm ? (
          <div className="flex gap-3">
            <button
              onClick={() => setShowResetConfirm(false)}
              className="flex-1 py-3 px-6 rounded-xl bg-[var(--clue-light)]/50
                font-bold text-2xl active:scale-[0.98] transition-transform touch-manipulation"
            >
              Cancelar
            </button>
            <button
              onClick={handleReset}
              className="flex-1 py-3 px-6 rounded-xl bg-red-700
                font-bold text-2xl active:scale-[0.98] transition-transform touch-manipulation"
            >
              Confirmar
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowResetConfirm(true)}
            className="w-full py-3 px-6 rounded-xl bg-[var(--clue-accent)]
              font-bold text-2xl active:scale-[0.98] transition-transform touch-manipulation
              border border-[var(--clue-gold)]/30"
          >
            Resetar Jogo
          </button>
        )}
      </div>

      <div className="fixed bottom-20 right-4 text-sm opacity-60">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-3 h-3 rounded bg-red-900" />
          <span>Eliminado</span>
        </div>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-3 h-3 rounded bg-yellow-700" />
          <span>Talvez</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-green-800" />
          <span>Confirmado</span>
        </div>
      </div>
    </main>
  );
}
