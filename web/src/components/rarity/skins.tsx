import type { ComponentType } from "react";
import type { Card as CardT, CardSkin } from "../../types";
import { Celeste, CelesteDefs } from "./celeste";
import { Mignon, MignonDefs } from "./mignon";
import { Neon, NeonDefs } from "./neon";

// Styles de cadre au choix des UR / MYTH (en plus du gothique et du classique, dans Card.tsx)
export const RARITY_SKINS: Record<Exclude<CardSkin, "gothique" | "classique">, ComponentType<{ card: CardT }>> = {
  mignon: Mignon,
  neon: Neon,
  celeste: Celeste,
};

/** Degrades et symboles partages, montes une fois dans SkinFilters */
export function RarityDefs() {
  return (
    <>
      <MignonDefs />
      <NeonDefs />
      <CelesteDefs />
    </>
  );
}
