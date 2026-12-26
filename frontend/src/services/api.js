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


const listingAuth = (key) => ({ headers: { Authorization: `Bearer ${key}` } });

export const getManagedProperty = (id, key) =>
  axios.get(`${API_URL}/properties/${id}/manage`, listingAuth(key));

export const updateProperty = (id, key, data) =>
  axios.put(`${API_URL}/properties/${id}`, data, listingAuth(key));

export const deleteProperty = (id, key) =>
  axios.delete(`${API_URL}/properties/${id}`, listingAuth(key));
