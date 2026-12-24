import { apiConnector, clearTokens } from "../apiconnector";
import { authEndpoints } from "../apis";

const { LOGIN_API, LOGOUT_API } = authEndpoints;

export const login = async (bodyData) => {
  const response = await apiConnector({
    method: "POST",
    url: LOGIN_API,
    bodyData,
  });

  return response.data;
};

export const logout = async () => {
  try {
    const response = await apiConnector({
      method: "POST",
      url: LOGOUT_API,
    });

    return response.data;
  } finally {
    // Clear tokens whether or not the server call succeeded.
    clearTokens();
    localStorage.removeItem("profile");
  }
};
