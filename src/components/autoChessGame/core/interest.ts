import { FINANCE_INTEREST_CAP, NORMAL_INTEREST_CAP } from "./gameData";

export function interestForGold(gold: number, financeLevel: number) {
  const enhanced = financeLevel >= 2;
  const step = enhanced ? 4 : 5;
  const cap = enhanced ? FINANCE_INTEREST_CAP : NORMAL_INTEREST_CAP;
  const income = Math.min(cap, Math.floor(gold / step));
  return {
    income,
    step,
    cap,
    spare: gold - income * step,
    needed: income === cap ? null : (income + 1) * step - gold,
  };
}
