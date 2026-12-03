import { apiConnector } from "../apiconnector";
import { supportEndpoints } from "../apis";

const { SUPPORT_TICKETS_API } = supportEndpoints;

export const getSupportTickets = async (params) => {
  const response = await apiConnector({
    method: "GET",
    url: SUPPORT_TICKETS_API,
    params,
  });

  return response.data;
};

// body: { status, adminReply? } — status is always required
export const updateSupportTicket = async (id, body) => {
  const response = await apiConnector({
    method: "PATCH",
    url: `${SUPPORT_TICKETS_API}/${id}`,
    bodyData: body,
  });

  return response.data;
};
