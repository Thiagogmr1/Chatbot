import { Outlet } from "react-router-dom";
import NavBar from "../navBar/navBar";

const PageLayout = () => {
  return (
    <div>
      <div>
        <NavBar />
      </div>
      <div>
        <Outlet />
      </div>
    </div>
  );
};
export default PageLayout;
