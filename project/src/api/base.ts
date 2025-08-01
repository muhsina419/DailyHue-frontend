const BASE_URL = "http://127.0.0.1:8000"; // or use env var

const fetchData = async () => {
  const response = await fetch(`${BASE_URL}/api/some-endpoint`);
  const data = await response.json();
  console.log(data);
};