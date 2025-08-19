import { Outlet } from 'react-router-dom'
import RequireUserAuth from "../components/user/RequireUserAuth";

export default function UserAuthLayout() {
  return (
    <RequireUserAuth>
      <Outlet />
    </RequireUserAuth>
  )
}
