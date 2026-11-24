const API_URL = (import.meta.env.VITE_API_URL as string | undefined) || "/api";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function lerResposta<T>(resposta: Response): Promise<T> {
  if (resposta.status === 204) {
    return undefined as T;
  }

  const dados = await resposta.json().catch(() => ({}) as Record<string, unknown>);
  if (!resposta.ok) {
    const mensagem =
      typeof dados.mensagem === "string"
        ? dados.mensagem
        : typeof dados.message === "string"
          ? dados.message
          : "Não foi possível concluir a operação.";
    throw new ApiError(resposta.status, mensagem);
  }
  return dados as T;
}

export async function apiRequest<T>(
  rota: string,
  opcoes: RequestInit = {},
  token?: string
): Promise<T> {
  const headers = new Headers(opcoes.headers);
  if (opcoes.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const resposta = await fetch(`${API_URL}${rota}`, {
    ...opcoes,
    headers
  });
  return lerResposta<T>(resposta);
}
