export const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function toNumber(value: number | string) {
  return Number(value);
}

