"use client";

import { useState, useEffect, useCallback } from "react";

type ItemState = "none" | "have" | "eliminated";

interface GameState {
  suspects: Record<string, ItemState>;
  locations: Record<string, ItemState>;
  weapons: Record<string, ItemState>;
}

interface SectionsState {
  suspects: boolean;
  locations: boolean;
  weapons: boolean;
}

const SUSPECTS = [
  "Mrs. Peacock",
  "Miss Scarlet",
  "Mrs. White",
  "Reverendo Green",
  "Professor Plum",
  "Coronel Mostarda",
];

const LOCATIONS = [
  "Sala de Estar",
  "Sala de Jantar",
  "Cozinha",
  "Salão de Musica",
  "Jardim de Inverno",
  "Sala de Jogos",
  "Biblioteca",
  "Escritório",
  "Entrada",
];

const WEAPONS = [
  "Castiçal",
  "Faca",
  "Cano de Chumbo",
  "Revólver",
  "Corda",
  "Chave Inglesa",
];

const STORAGE_KEY = "clue-state";
const SECTIONS_KEY = "clue-sections";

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
    none: "have",
    have: "eliminated",
    eliminated: "none",
  };
  return cycle[current];
}

function StateIcon({ state }: { state: ItemState }) {
  if (state === "have") {
    return (
      <svg
        className="w-5 h-5 text-green-300"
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
  if (state === "eliminated") {
    return (
      <svg
        className="w-5 h-5 text-red-300"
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
    state === "have"
      ? "bg-[var(--state-have)]"
      : state === "eliminated"
      ? "bg-[var(--state-eliminated)]"
      : "bg-[var(--clue-light)]/30";

  const textClass = state === "eliminated" ? "line-through opacity-60" : "";

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg ${bgClass}
        transition-all duration-200 active:scale-[0.98] touch-manipulation`}
    >
      <span className={`text-2xl ${textClass}`}>{name}</span>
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

export default function Home() {
  const [gameState, setGameState] = useState<GameState>(createInitialState);
  const [sections, setSections] = useState<SectionsState>({
    suspects: true,
    locations: true,
    weapons: true,
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    const savedState = localStorage.getItem(STORAGE_KEY);
    const savedSections = localStorage.getItem(SECTIONS_KEY);

    if (savedState) {
      try {
        setGameState(JSON.parse(savedState));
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
    setSections({ suspects: true, locations: true, weapons: true });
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

      <div className="fixed bottom-20 right-4 text-lg opacity-60">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-3 h-3 rounded bg-[var(--state-have)]" />
          <span>Tenho</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-[var(--state-eliminated)]" />
          <span>Eliminado</span>
        </div>
      </div>
    </main>
  );
}
