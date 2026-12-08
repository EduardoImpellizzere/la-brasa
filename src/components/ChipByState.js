import { Chip } from "./ui";

// Traduce el estado de un item/asado al color del chip
export default function ChipByState({ state, label }) {
  const isOk = state === "confirmado" || state === "comprado";
  const variant = isOk ? "ok" : state === "warning" ? "warn" : "pending";

  return (
    <Chip variant={variant} check={isOk}>
      {label}
    </Chip>
  );
}
