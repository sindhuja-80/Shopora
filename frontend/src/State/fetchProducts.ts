import axios from "axios";

const api = `${process.env.REACT_APP_API_BASE_URL || "https://shopora-wm3s.onrender.com"}/products`;

export const fetchProducts = async () => {
  try {
    const response = await axios.get(api);
    console.log("Products:", response.data);
  } catch (error) {
    console.error("Failed to fetch products:", error);
  }
};