const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwf0nUfmWFK809mFxMyyef7h6TIZdtXVXTUcUfjDFZtCodX4OCiOVVv0xxE2ZJQVUgK/exec";

export async function saveScore(data) {
  const response = await fetch(SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify(data),
  });

  return response.json();
}