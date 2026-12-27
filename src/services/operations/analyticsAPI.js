import { apiConnector } from "../apiconnector";
import { analyticsEndpoints } from "../apis";

const { STUDENTS_PERFORMANCE_API } = analyticsEndpoints;

export const getStudentsPerformance = async (params) => {
  const response = await apiConnector({
    method: "GET",
    url: STUDENTS_PERFORMANCE_API,
    params,
  });

  return response.data;
};
