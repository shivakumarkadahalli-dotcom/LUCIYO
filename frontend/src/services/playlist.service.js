import API from "./api";

export const createPlaylist = async ({ name, description }) => {
  const response = await API.post("/playlist/", { name, description });
  return response.data;
};

export const getUserPlaylists = async (userId) => {
  const response = await API.get(`/playlist/user/${userId}`);
  return response.data;
};

export const getPlaylistById = async (playlistId) => {
  const response = await API.get(`/playlist/${playlistId}`);
  return response.data;
};

export const updatePlaylist = async (playlistId, { name, description }) => {
  const response = await API.patch(`/playlist/${playlistId}`, { name, description });
  return response.data;
};

export const deletePlaylist = async (playlistId) => {
  const response = await API.delete(`/playlist/${playlistId}`);
  return response.data;
};

export const addVideoToPlaylist = async (videoId, playlistId) => {
  const response = await API.patch(`/playlist/add/${videoId}/${playlistId}`);
  return response.data;
};

export const removeVideoFromPlaylist = async (videoId, playlistId) => {
  const response = await API.patch(`/playlist/remove/${videoId}/${playlistId}`);
  return response.data;
};
