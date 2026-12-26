// Online: set VITE_API_URL on the hosting site. On your laptop: localhost.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Send a request to the backend and return the answer
export async function api(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` })
      },
      body: body && JSON.stringify(body)
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}