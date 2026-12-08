// Une clases ignorando las vacías: cx("a", cond && "b") → "a b"
export function cx(...clases) {
  return clases.filter(Boolean).join(" ");
}
