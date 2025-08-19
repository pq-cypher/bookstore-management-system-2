export async function checkAdminAuth() {
  const response = await fetch(`/api/admin/check-auth.php`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  const data = await response.json();
  return data.isAuthenticated;
}