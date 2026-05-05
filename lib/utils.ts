export const CURRENCY_FORMATTER = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

export function toNumber(value: string | number) {
  if (typeof value === "number") return value;
  return Number.parseFloat(value);
}

export function seasonLabel(season: string) {
  const map: Record<string, string> = {
    navidad: "Navidad",
    halloween: "Halloween",
    bisuteria: "Bisutería",
    aceites_esenciales: "Aceites esenciales",
    dia_de_muertos: "Día de Muertos",
    san_valentin: "San Valentín",
    otros: "Otros",
  };
  return map[season] ?? season;
}
