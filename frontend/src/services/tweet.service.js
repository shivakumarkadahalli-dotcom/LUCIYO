import API from "./api";

export const createTweet = async (content) => {
  const response = await API.post("/tweets/", { content });
  return response.data;
};

export const getUserTweets = async (userId) => {
  const response = await API.get(`/tweets/user/${userId}`);
  return response.data;
};

export const updateTweet = async (tweetId, content) => {
  const response = await API.patch(`/tweets/${tweetId}`, { content });
  return response.data;
};

export const deleteTweet = async (tweetId) => {
  const response = await API.delete(`/tweets/${tweetId}`);
  return response.data;
};
