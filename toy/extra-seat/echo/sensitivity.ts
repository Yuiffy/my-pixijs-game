export function bindSensitivity(apply: (value: number) => void) {
  const range = document.querySelector<HTMLInputElement>("#mouse-range")!;
  const field = document.querySelector<HTMLInputElement>("#mouse-number")!;
  const key = "echo.mouse";
  const min = Number(range.min);
  const max = Number(range.max);
  let current = 1;
  try {
    const saved = Number(localStorage.getItem(key));
    if (saved >= min && saved <= max) current = saved;
  } catch {
    // File URLs can be opened with storage disabled.
  }

  function update(value: number, editing = false) {
    if (Number.isFinite(value)) {
      const next = Math.round(Math.min(max, Math.max(min, value)) * 100) / 100;
      if (next !== current) {
        current = next;
        try {
          localStorage.setItem(key, String(current));
        } catch {
          // Keep the setting for this session.
        }
      }
    }
    range.value = String(current);
    if (!editing) field.value = current.toFixed(2);
    apply(current);
  }
  range.oninput = () => update(range.valueAsNumber);
  field.oninput = () => {
    // Leave partial decimals alone until the player finishes typing.
    const value = field.valueAsNumber;
    if (value >= min && value <= max) update(value, true);
  };
  field.onblur = () => update(field.valueAsNumber);
  field.onkeydown = (event) => {
    event.stopPropagation();
    if (event.key === "Enter" || event.key === "Escape") field.blur();
  };
  document.getElementById("mouse-reset")!.onclick = () => update(1);
  update(current);
}
