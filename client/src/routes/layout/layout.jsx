import "./layout.scss";
import Navbar from "../../components/navbar/Navbar";
import { Navigate, Outlet } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import Footer from "../../components/footer/Footer";
import { SliderContext } from "../../context/SliderContext";
import Modal from "../../components/modal/Modal";

function Layout() {
  const { isSliderOpen } = useContext(SliderContext);

  return (
    <div className="layout">
      <Navbar />
      <Modal />
      <div className="content">
        <Outlet />
      </div>
      {!isSliderOpen && <Footer />}
    </div>
  );
}

function RequireAuth() {
  const { currentUser } = useContext(AuthContext);
  const { isSliderOpen } = useContext(SliderContext);

  if (!currentUser) return <Navigate to="/login" />;

  return (
    <div className="layout">
      <Navbar />
      <Modal />
      <div className="content">
        <Outlet />
      </div>
      {!isSliderOpen && <Footer />}
    </div>
  );
}

export { Layout, RequireAuth };
