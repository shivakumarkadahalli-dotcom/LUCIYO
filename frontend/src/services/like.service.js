import API from "./api";

export const toggleVideoLike = async (videoId) => {
  const response = await API.post(`/likes/toggle/v/${videoId}`);
  return response.data;
};

export const toggleCommentLike = async (commentId) => {
  const response = await API.post(`/likes/toggle/c/${commentId}`);
  return response.data;
};

export const toggleTweetLike = async (tweetId) => {
  const response = await API.post(`/likes/toggle/t/${tweetId}`);
  return response.data;
};

export const getLikedVideos = async () => {
  const response = await API.get("/likes/videos");
  return response.data;
};
