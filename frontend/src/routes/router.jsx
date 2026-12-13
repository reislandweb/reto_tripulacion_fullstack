import { createBrowserRouter } from "react-router";
import App from '../Layouts/App'
import Login from "../pages/Login/Login";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />
  },
  {
    path: "/login",
    element: <Login />
      }
]);

export default router;