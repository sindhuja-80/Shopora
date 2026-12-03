import React from "react";
import DrawerList from "../../component/DrawerList";
import {
  Dashboard,
  LocalOffer,
  Add,
  Home,
  Bolt,
  Category,
  AccountBox,
  Logout,
  Inventory2,
  People,
  AddPhotoAlternate,
} from "@mui/icons-material";

const menu = [
  {
    name: "Dashboard",
    path: "/admin",
    icon: <Dashboard className="text-primary-color" />,
    activeIcon: <Dashboard className="text-white" />,
  },
  {
    name: "Sellers",
    path: "/admin/sellers",
    icon: <People className="text-primary-color" />,
    activeIcon: <People className="text-white" />,
  },
  {
    name: "Add Product",
    path: "/admin/add-product",
    icon: <Add className="text-primary-color" />,
    activeIcon: <Add className="text-white" />,
  },
  {
    name: "Homepage photos",
    path: "/admin/home-grid",
    icon: <AddPhotoAlternate className="text-primary-color" />,
    activeIcon: <AddPhotoAlternate className="text-white" />,
  },
  {
    name: "Products without photos",
    path: "/admin/products-without-photos",
    icon: <Inventory2 className="text-primary-color" />,
    activeIcon: <Inventory2 className="text-white" />,
  },
  {
    name: "Coupons",
    path: "/admin/coupons",
    icon: <LocalOffer className="text-primary-color" />,
    activeIcon: <LocalOffer className="text-white" />,
  },
  {
    name: "Add New Coupon",
    path: "/admin/add-coupon",
    icon: <Add className="text-primary-color" />,
    activeIcon: <Add className="text-white" />,
  },
  {
    name: "Home Page",
    path: "/admin/home-grid",
    icon: <Home className="text-primary-color" />,
    activeIcon: <Home className="text-white" />,
  },
  {
    name: "Electronics Category",
    path: "/admin/electronics-category",
    icon: <Bolt className="text-primary-color" />,
    activeIcon: <Bolt className="text-white" />,
  },
  {
    name: "Shop By Category",
    path: "/admin/shop-by-category",
    icon: <Category className="text-primary-color" />,
    activeIcon: <Category className="text-white" />,
  },
  {
    name: "Deals",
    path: "/admin/deals",
    icon: <LocalOffer className="text-primary-color" />,
    activeIcon: <LocalOffer className="text-white" />,
  },
];

const menu2 = [
  {
    name: "Account",
    path: "/admin/account",
    icon: <AccountBox className="text-primary-color" />,
    activeIcon: <AccountBox className="text-white" />,
  },
  {
    name: "Logout",
    path: "/",
    icon: <Logout className="text-primary-color" />,
    activeIcon: <Logout className="text-white" />,
  },
];

const AdminDrawerList = ({ toggleDrawer }: { toggleDrawer: () => void }) => {
  return (
    <DrawerList
      menu={menu}
      menu2={menu2}
      toggleDrawer={toggleDrawer}
    />
  );
};

export default AdminDrawerList;