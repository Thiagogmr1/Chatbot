import { Outlet } from "react-router-dom";
import NavBar from "../navBar/navBar";

const MainLayout = () => {
  return (
    <div>
      <NavBar />
      <div>
        <Outlet /> {/* Renderiza as páginas filhas */}
      </div>
    </div>
  );
};

export default MainLayout;
