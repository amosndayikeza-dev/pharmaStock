// ============================================================
// Client API pour les utilisateurs (Admin uniquement)
// ============================================================
import client from "./client";

export async function listUsers(params = {}) {
  const { data } = await client.get("/users/", { params });
  return data;
}

export async function fetchAllUsers() {
  const all = [];
  let page = 1;
  let hasNext = true;
  const safety = 20;
  while (hasNext && page <= safety) {
    const { data } = await client.get("/users/", { params: { page } });
    if (Array.isArray(data.results)) all.push(...data.results);
    hasNext = !!data.next;
    page += 1;
  }
  return all;
}

export async function createUser(payload) {
  const { data } = await client.post("/users/", payload);
  return data;
}

export async function updateUser(id, payload) {
  const { data } = await client.patch(`/users/${id}/`, payload);
  return data;
}

export async function deactivateUser(id) {
  const { data } = await client.patch(`/users/${id}/deactivate/`);
  return data;
}

export async function activateUser(id) {
  const { data } = await client.patch(`/users/${id}/activate/`);
  return data;
}
