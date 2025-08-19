export async function checkUserAuth() {
  const response = await fetch(`/api/user/check-auth.php`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  const data = await response.json();
  return data.isAuthenticated;
}