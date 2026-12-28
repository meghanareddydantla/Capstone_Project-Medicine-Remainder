const API_URL = "https://capstone-project-medicine-remainder-1mqd.onrender.com";
export const apiRequest = async (endpoint, method = "GET", data = null) => {
    const token = localStorage.getItem("token");
    const headers = {"Content-Type": "application/json"};
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    const options = {method,headers};
    if (data) {
        options.body = JSON.stringify(data);
    }
    const response = await fetch(`${API_URL}${endpoint}`, options);
    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.error || result.message || "Something went wrong");
    }
    return result;
};
