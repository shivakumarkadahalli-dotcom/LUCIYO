import API from "./api";

export const getAllVideos = async ({
  page = 1,
  limit = 12,
  query = "",
  sortBy = "createdAt",
  sortType = "desc",
  userId = "",
} = {}) => {
  const params = { page, limit, sortBy, sortType };
  if (query?.trim()) params.query = query.trim();
  if (userId) params.userId = userId;

  const response = await API.get("/videos/", { params });
  return response.data;
};

export const publishVideo = async (formData, onUploadProgress) => {
  const response = await API.post("/videos/", formData, {
    onUploadProgress,
  });
  return response.data;
};

export const getVideoById = async (videoId) => {
  const response = await API.get(`/videos/${videoId}`);
  return response.data;
};

export const updateVideo = async (videoId, { title, description, thumbnail }) => {
  let payload;
  if (thumbnail instanceof File) {
    payload = new FormData();
    if (title !== undefined) payload.append("title", title);
    if (description !== undefined) payload.append("description", description);
    payload.append("thumbnail", thumbnail);
  } else {
    payload = {};
    if (title !== undefined) payload.title = title;
    if (description !== undefined) payload.description = description;
  }

  const response = await API.patch(`/videos/${videoId}`, payload);
  return response.data;
};

export const deleteVideo = async (videoId) => {
  const response = await API.delete(`/videos/${videoId}`);
  return response.data;
};

export const togglePublishStatus = async (videoId) => {
  const response = await API.patch(`/videos/toggle/publish/${videoId}`);
  return response.data;
};
