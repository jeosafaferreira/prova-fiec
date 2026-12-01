export default async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });

  if (!response.ok) {
    let message = 'Não foi possível concluir a operação.';
    try {
      const body = await response.json();
      message = body.erro || body.detail || body.message || message;
    } catch {
      // A resposta pode não conter JSON.
    }
    throw new Error(message);
  }

  return response.status === 204 ? null : response.json();
}
