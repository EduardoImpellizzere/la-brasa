// fetch con JSON que lanza un Error con el mensaje de la API si falla
export async function enviarJson(url, method, body) {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Algo salió mal, probá de nuevo");
  }

  return response.status === 204 ? null : response.json();
}
