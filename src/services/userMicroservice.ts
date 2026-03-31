import axios from "axios";
import { config } from "../config/env";

const userMicroservice = axios.create({
  baseURL: `${config.USER_MICROSERVICE_URL}`,
});

export const getUserById = async (id: string, token: string) => {
  const response = await userMicroservice.get(`/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export default userMicroservice;
