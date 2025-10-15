import { Outlet } from "react-router-dom";
import NavBar from "../navBar/navBar";

const MainLayout = () => {
  return (
    <div>
      <NavBar />
      <div>
        <Outlet /> {/* <-- Esse Outlet é essencial */}
      </div>
    </div>
  );
};

export default MainLayout;
