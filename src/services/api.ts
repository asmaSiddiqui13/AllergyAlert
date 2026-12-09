import axios from "axios";

const API = axios.create({
  baseURL: "http://:5000",
  headers: {
    "Content-Type": "application/json",
  },
});

export default API;
