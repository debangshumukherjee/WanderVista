import HomePage from "./routes/homePage/homePage";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import ListPage from "./routes/listPage/listPage";
import { Layout, RequireAuth } from "./routes/layout/layout";
import SinglePage from "./routes/singlePage/singlePage";
import ProfilePage from "./routes/profilePage/profilePage";
import Login from "./routes/login/login";
import Register from "./routes/register/register";
import ProfileUpdatePage from "./routes/profileUpdatePage/profileUpdatePage";
import NewPostPage from "./routes/newPostPage/newPostPage";
import {
  listPageLoader,
  profilePageLoader,
  singlePageLoader,
} from "./lib/loaders";
import PostUpdatePage from "./routes/PostUpdatePage/postUpdatePage";
import ScrollToTop from "./components/ScrollToTop";
import AboutPage from "./routes/aboutPage/aboutPage";
import PlanPage from "./routes/planPage/planPage";
import { SliderContextProvider } from "./context/SliderContext";
import VerificationPage from "./routes/verificationPage/verificationPage";
import ForgotPassword from "./routes/forgotPassword/ForgotPassword";
import ResetPassword from "./routes/resetPassword/ResetPassword";
import ForgotUsername from "./routes/forgotUsername/ForgotUsername";

function App() {
  const router = createBrowserRouter([
    {
      path: "/",
      element: (
        <>
          <ScrollToTop />
          <Layout />
        </>
      ),
      children: [
        { path: "/", element: <HomePage /> },
        { path: "/list", element: <ListPage />, loader: listPageLoader },
        { path: "/login", element: <Login /> },
        { path: "/register", element: <Register /> },
        { path: "/verify-email", element: <VerificationPage /> },
        { path: "/forgot-password", element: <ForgotPassword /> },
        { path: "/reset-password/:token", element: <ResetPassword /> },
        { path: "/forgot-username", element: <ForgotUsername /> },
        { path: "/about", element: <AboutPage /> },
        { path: "/plan", element: <PlanPage /> },
        { path: "/:id", element: <SinglePage />, loader: singlePageLoader },
      ],
    },
    {
      path: "/",
      element: (
        <>
          <ScrollToTop />
          <RequireAuth />
        </>
      ),
      children: [
        {
          path: "/profile",
          element: <ProfilePage />,
          loader: profilePageLoader,
        },
        { path: "/profile/update", element: <ProfileUpdatePage /> },
        { path: "/add", element: <NewPostPage /> },
        { path: "/post/postupdate/:id", element: <PostUpdatePage /> },
      ],
    },
  ]);

  return (
    <SliderContextProvider>
      <RouterProvider router={router} />
    </SliderContextProvider>
  );
}

export default App;
