import { apiConnector } from "../apiconnector";
import { appEndpoints } from "../apis";

const { APPS_API } = appEndpoints;

export const getApps = async () => {
  const response = await apiConnector({ method: "GET", url: APPS_API });

  return response.data;
};

export const createApp = async (body) => {
  const response = await apiConnector({
    method: "POST",
    url: APPS_API,
    bodyData: body,
  });

  return response.data;
};

export const updateApp = async (id, body) => {
  const response = await apiConnector({
    method: "PATCH",
    url: `${APPS_API}/${id}`,
    bodyData: body,
  });

  return response.data;
};

export const toggleAppStatus = async (id) => {
  const response = await apiConnector({
    method: "PATCH",
    url: `${APPS_API}/${id}/status`,
  });

  return response.data;
};

export const deleteApp = async (id) => {
  const response = await apiConnector({
    method: "DELETE",
    url: `${APPS_API}/${id}`,
  });

  return response.data;
};
