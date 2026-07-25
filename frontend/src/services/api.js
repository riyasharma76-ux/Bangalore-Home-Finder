import axios from "axios";

const API_URL = "https://bangalore-home-finder-1.onrender.com";


export const getLocations = () => {
  return axios.get(`${API_URL}/get_location_names`);
};


export const predictPrice = (data) => {
  return axios.post(`${API_URL}/predict`, data);
};


export const getProperties = () => {
  return axios.get(`${API_URL}/properties`);
};


export const signupUser = (data) => {
  return axios.post(`${API_URL}/signup`, data);
};


export const loginUser = (data) => {
  return axios.post(`${API_URL}/login`, data);
};