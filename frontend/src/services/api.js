import axios from "axios";

const API_URL = (import.meta.env.VITE_API_URL || "https://bangalore-home-finder-1.onrender.com").replace(/\/$/, "");


export const getLocations = () => {
  return axios.get(`${API_URL}/get_location_names`);
};


export const predictPrice = (data) => {
  return axios.post(`${API_URL}/predict`, data);
};


export const getProperties = () => {
  return axios.get(`${API_URL}/properties`).then((response) => {
    response.data = response.data.map((property) => ({
      ...property,
      image: property.image?.startsWith("/") ? `${API_URL}${property.image}` : property.image,
    }));
    return response;
  });
};


export const signupUser = (data) => {
  return axios.post(`${API_URL}/signup`, data);
};


export const loginUser = (data) => {
  return axios.post(`${API_URL}/login`, data);
};

export const createProperty = (data) => axios.post(`${API_URL}/properties`, data);
