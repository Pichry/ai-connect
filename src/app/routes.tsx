import { createBrowserRouter } from "react-router";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AdminLayout } from "./components/layout/AdminLayout";
import { Root } from "./components/layout/Root";
import { About } from "./pages/About";
import { Advocacy } from "./pages/Advocacy";
import { Contact } from "./pages/Contact";
import { Donate } from "./pages/Donate";
import { Events } from "./pages/Events";
import { Gallery } from "./pages/Gallery";
import { Home } from "./pages/Home";
import { Join } from "./pages/Join";
import { NotFound } from "./pages/NotFound";
import { Partners } from "./pages/Partners";
import { Programs } from "./pages/Programs";
import { Research } from "./pages/Research";
import { Team } from "./pages/Team";
import { Dashboard } from "./pages/admin/Dashboard";
import { Login } from "./pages/admin/Login";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "about", Component: About },
      { path: "programs", Component: Programs },
      { path: "events", Component: Events },
      { path: "research", Component: Research },
      { path: "advocacy", Component: Advocacy },
      { path: "partners", Component: Partners },
      { path: "team", Component: Team },
      { path: "gallery", Component: Gallery },
      { path: "join", Component: Join },
      { path: "contact", Component: Contact },
      { path: "donate", Component: Donate },
      { path: "*", Component: NotFound },
    ],
  },
  {
    path: "/admin",
    Component: AdminLayout,
    children: [
      {
        index: true,
        element: (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
      },
      { path: "login", Component: Login },
    ],
  },
]);
