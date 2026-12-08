import API, { clearAccessToken, setAccessToken } from "./api";

export const registerUser = async (formData) => {
  const response = await API.post("/users/register", formData);
  return response.data;
};

export const loginUser = async ({ identifier, password }) => {
  const trimmed = identifier.trim();
  const payload = trimmed.includes("@")
    ? { email: trimmed, password }
    : { username: trimmed.toLowerCase(), password };

  const response = await API.post("/users/login", payload);
  const accessToken = response.data?.data?.accessToken;
  if (accessToken) {
    setAccessToken(accessToken);
  }
  return response.data;
};

export const logoutUser = async () => {
  try {
    const response = await API.post("/users/logout");
    return response.data;
  } finally {
    clearAccessToken();
  }
};

export const refreshAccessToken = async () => {
  const response = await API.post("/users/refresh-token");
  const accessToken = response.data?.data?.accessToken;
  if (accessToken) {
    setAccessToken(accessToken);
  }
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await API.get("/users/current-user");
  return response.data;
};

export const changePassword = async ({ oldPassword, newPassword }) => {
  const response = await API.post("/users/change-password", {
    oldPassword,
    newPassword,
  });
  return response.data;
};

export const updateAccountDetails = async ({ fullName, email }) => {
  const response = await API.patch("/users/update-account", {
    fullName,
    email,
  });
  return response.data;
};

export const updateAvatar = async (file) => {
  const formData = new FormData();
  formData.append("avatar", file);
  const response = await API.patch("/users/avatar", formData);
  return response.data;
};

export const updateCoverImage = async (file) => {
  const formData = new FormData();
  formData.append("coverImage", file);
  const response = await API.patch("/users/cover-image", formData);
  return response.data;
};

export const getChannelProfile = async (username) => {
  const response = await API.get(`/users/c/${encodeURIComponent(username)}`);
  return response.data;
};

export const getWatchHistory = async () => {
  const response = await API.get("/users/history");
  return response.data;
};

export const checkHealth = async () => {
  const response = await API.get("/healthcheck/");
  return response.data;
};
