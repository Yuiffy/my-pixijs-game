/** A living fighter can have only a fraction of one point left after damage mitigation. */
export const vitalValue = (value: number) => (value > 0 && value < 1 ? value : Math.round(value));

export const formatVital = (value: number) => (value > 0 && value < 1 ? "<1" : String(Math.round(value)));
