import axios from "axios";

const API_URL = "http://127.0.0.1:8000";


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