export async function askGemini(
  prompt: string,
  contextPrompt: string,
  history: { role: 'user' | 'model'; text: string }[] = []
): Promise<string> {
  const res = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, contextPrompt, history }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Erro ao comunicar com o servidor de IA.');
  }

  return data.reply;
}
