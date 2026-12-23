import apiRequest from "../utils/apiRequest";

export async function loginUser(credentials) {
  const { data } = await apiRequest.post("/auth/login", credentials);
  return data;
}

export async function logoutUser() {
  const { data } = await apiRequest.post("/auth/logout");
  return data;
}

export async function updateAdminCredentials(userId, credentials) {
  const { data } = await apiRequest.patch(
    `/auth/admin/users/${encodeURIComponent(userId)}/update`,
    credentials,
  );

  const authResult = data.user;
  if (!authResult?.user || !authResult.token || !authResult.refreshToken) {
    throw new Error("The server returned an invalid admin update response.");
  }

  return {
    ...data,
    user: authResult.user,
    token: authResult.token,
    refreshToken: authResult.refreshToken,
  };
}

export async function createManager(credentials) {
  const { data } = await apiRequest.post("/auth/register", credentials);
  return data;
}

export async function listManagers() {
  const { data } = await apiRequest.get("/auth/admin/users");
  if (!Array.isArray(data.users)) {
    throw new Error("The server returned an invalid manager list.");
  }
  return data.users.filter((user) => user.role === "manager");
}

export async function deleteManager(userId) {
  const { data } = await apiRequest.post(`/auth/${userId}/delete`);
  return data;
}
