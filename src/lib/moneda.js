// Montos en euros con formato español: 1.234,50 €
const formato = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
});

export function formatearEuros(monto) {
  return formato.format(Number(monto) || 0);
}
