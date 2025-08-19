import api from "./axios";

export interface Policy {
  _id?: string;
  title: string;
  version: string;
  effectiveDate: string;
  content: string;
  type: string;
}

export const fetchPolicies = async (): Promise<Policy[]> => {
  const res = await api.get("/policies");
  return res.data;
};

export const createPolicy = async (policy: Policy): Promise<Policy> => {
  const res = await api.post("/policies", policy);
  return res.data;
};

export const updatePolicy = async (
  id: string,
  policy: Policy
): Promise<Policy> => {
  const res = await api.put(`/policies/${id}`, policy);
  return res.data;
};
