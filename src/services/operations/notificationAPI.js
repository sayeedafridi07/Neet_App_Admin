import { apiConnector } from "../apiconnector";
import { notificationEndpoints } from "../apis";

const { NOTIFICATIONS_API } = notificationEndpoints;

export const getNotifications = async (params) => {
  const response = await apiConnector({
    method: "GET",
    url: NOTIFICATIONS_API,
    params,
  });
  return response.data;
};

// Sends now, or schedules when body.scheduledAt is set
export const createNotification = async (body) => {
  const response = await apiConnector({
    method: "POST",
    url: NOTIFICATIONS_API,
    bodyData: body,
  });
  return response.data;
};

export const cancelNotification = async (id) => {
  const response = await apiConnector({
    method: "PATCH",
    url: `${NOTIFICATIONS_API}/${id}/cancel`,
  });
  return response.data;
};

export const retryNotification = async (id) => {
  const response = await apiConnector({
    method: "POST",
    url: `${NOTIFICATIONS_API}/${id}/retry`,
  });
  return response.data;
};
