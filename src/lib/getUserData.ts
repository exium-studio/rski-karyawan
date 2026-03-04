export default function getUserData() {
  try {
    const storedData = localStorage.getItem("__user_data");
    if (!storedData) return null;
    return JSON.parse(storedData);
  } catch {
    localStorage.removeItem("__auth_token");
    localStorage.removeItem("__user_data");
    return null;
  }
}
