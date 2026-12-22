// ============================================================
// Endpoints d'authentification
// ============================================================
import client, { storage } from "./client";

export async function login(username, password) {
  const { data } = await client.post("/auth/login/", { username, password });
  storage.setTokens(data.access, data.refresh);
  return data; // { access, refresh, user }
}

export async function logout() {
  const refresh = storage.getRefresh();
  try {
    if (refresh) {
      await client.post("/auth/logout/", { refresh });
    }
  } finally {
    storage.clear();
  }
}

export async function changePassword(oldPassword, newPassword) {
  const { data } = await client.post("/auth/change-password/", {
    old_password: oldPassword,
    new_password: newPassword,
  });
  return data;
}

export async function getMe() {
  const { data } = await client.get("/users/me/");
  return data;
}
