import API from "./api";

export const getVideoComments = async (videoId, { page = 1, limit = 10 } = {}) => {
  const response = await API.get(`/comments/${videoId}`, {
    params: { page, limit },
  });
  return response.data;
};

export const addComment = async (videoId, content) => {
  const response = await API.post(`/comments/${videoId}`, { content });
  return response.data;
};

export const updateComment = async (commentId, content) => {
  const response = await API.patch(`/comments/c/${commentId}`, { content });
  return response.data;
};

export const deleteComment = async (commentId) => {
  const response = await API.delete(`/comments/c/${commentId}`);
  return response.data;
};
