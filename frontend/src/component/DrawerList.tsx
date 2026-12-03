import React from "react";
import ListItemIcon from "@mui/material/ListItemIcon";
import { Divider, ListItemText } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { clearAuth } from "../api/authStorage";

interface MenuItem {
  name: string;
  path: string;
  icon: React.ReactNode;
  activeIcon: React.ReactNode;
}

interface DrawerListProps {
  menu?: MenuItem[];
  menu2?: MenuItem[];
  toggleDrawer: () => void;
}
const DrawerList = ({
  menu = [],
  menu2 = [],
  toggleDrawer,
}: DrawerListProps) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavigate = (path: string) => {
    const item = [...menu, ...menu2].find((entry) => entry.path === path);
    if (item?.name.toLowerCase().includes("logout")) clearAuth();
    navigate(path);
    toggleDrawer();
  };

  return (
    <div className="h-full">
      <div className="flex flex-col h-full justify-between w-[300px] border-r py-5">
        <div className="space-y-2">
          {menu.map((item) => (
            <div
              key={item.path}
              className={`flex items-center space-x-2 px-4 py-2 cursor-pointer ${
                item.path === location.pathname
                  ? "bg-primary-color text-white"
                  : "hover:bg-primary-color hover:text-white"
              }`}
              onClick={() => handleNavigate(item.path)}
            >
              <ListItemIcon>
                {item.path === location.pathname
                  ? item.activeIcon
                  : item.icon}
              </ListItemIcon>
              <ListItemText primary={item.name} />
            </div>
          ))}
        </div>

        <div>
          <Divider />

          <div className="space-y-2 mt-2">
            {menu2.map((item) => (
              <div
                key={item.path}
                className={`flex items-center space-x-2 px-4 py-2 cursor-pointer ${
                  item.path === location.pathname
                    ? "bg-primary-color text-white"
                    : "hover:bg-primary-color hover:text-white"
                }`}
                onClick={() => handleNavigate(item.path)}
              >
                <ListItemIcon>
                  {item.path === location.pathname
                    ? item.activeIcon
                    : item.icon}
                </ListItemIcon>
                <ListItemText primary={item.name} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DrawerList;