import { useEffect, useState } from "react";
import { SHOP_UNITS, type ShopUnitId } from "../core/gameData";

const key = "rift-line.tracked-units.v1";

function readTrackedUnits(): ShopUnitId[] {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (Array.isArray(ids)) return SHOP_UNITS.filter(id => ids.includes(id));
  } catch {
    // A damaged preference must never prevent loading a run.
  }
  return [];
}

export function useTrackedUnits() {
  const [tracked, setTracked] = useState<ShopUnitId[]>([]);
  const [temporary, setTemporary] = useState(false);
  useEffect(() => {
    setTracked(readTrackedUnits());
    const sync = (event: StorageEvent) => {
      if (event.key === key || event.key === null) setTracked(readTrackedUnits());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function save(next: ShopUnitId[]) {
    setTracked(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }

  function toggle(id: ShopUnitId) {
    save(tracked.includes(id) ? tracked.filter(unit => unit !== id) : [...tracked, id]);
  }

  function add(ids: ShopUnitId[]) {
    save(Array.from(new Set([...tracked, ...ids])));
  }

  return { tracked, toggle, add, temporary };
}

export type UnitTracking = ReturnType<typeof useTrackedUnits>;
