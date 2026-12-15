import { createBrowserRouter } from "react-router";

import App from "../Layouts/App";
import Login from "../pages/Login/Login";
import PrivateRoute from "./privateRoute";

const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />
  },
  {
    path: "/",
    element: <PrivateRoute />,
    children: [
      {
        index: true,
        element: <App />
      }
    ]
  }
]);

export default router;