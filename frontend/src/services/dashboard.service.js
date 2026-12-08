import API from "./api";

export const getChannelStats = async () => {
  const response = await API.get("/dashboard/stats");
  return response.data;
};

export const getChannelVideos = async () => {
  const response = await API.get("/dashboard/videos");
  return response.data;
};
