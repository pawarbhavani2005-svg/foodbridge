export function buildApiUrl(path, baseUrl = import.meta.env?.VITE_API_URL || "") {
  const apiBase = baseUrl.trim().replace(/\/+$/, "");
  const apiPath = path.startsWith("/") ? path : `/${path}`;
  return `${apiBase}/api${apiPath}`;
}

export async function apiRequest(path, { token, ...options } = {}) {
  const response = await fetch(buildApiUrl(path), {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  let result = {};
  if (response.status !== 204) {
    try {
      result = await response.json();
    } catch {
      throw new Error("The server returned an invalid response");
    }
  }
  if (!response.ok) {
    throw new Error(result.message || "Something went wrong. Please try again.");
  }
  return result;
}
