import API from "./api";

export const toggleSubscription = async (channelId) => {
  const response = await API.post(`/subscriptions/c/${channelId}`);
  return response.data;
};

export const getChannelSubscribers = async (channelId) => {
  const response = await API.get(`/subscriptions/c/${channelId}`);
  return response.data;
};

export const getSubscribedChannels = async (subscriberId) => {
  const response = await API.get(`/subscriptions/u/${subscriberId}`);
  return response.data;
};
