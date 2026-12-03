import React, { useState } from "react";
import { Button } from "@mui/material";

import DealTable from "./DealTable";
import DealCategoryTable from "./DealCategoryTable";
import CreateDealForm from "./CreateDealForm";

const tabs = ["DEALS", "CATEGORY", "CREATE DEAL"];

const Deal = () => {
  const [activeTab, setActiveTab] = useState("DEALS");

  return (
    <div className="w-full">

      {/* Tabs */}
      <div className="flex gap-4 mb-5">

        {tabs.map((tab) => (
          <Button
            key={tab}
            variant={activeTab === tab ? "contained" : "outlined"}
            onClick={() => setActiveTab(tab)}
            sx={{
              backgroundColor:
                activeTab === tab ? "#009688" : "white",
              color: activeTab === tab ? "white" : "#80a9a3",
              borderColor: "#009688",
              fontWeight: 600,
              padding: "8px 18px",
              "&:hover": {
                backgroundColor:
                  activeTab === tab ? "#008577" : "#f5fafa",
              },
            }}
          >
            {tab}
          </Button>
        ))}

      </div>

      {/* Tab Content */}
      <div className="mt-5">

        {activeTab === "DEALS" && <DealTable />}

        {activeTab === "CATEGORY" && <DealCategoryTable />}

        {activeTab === "CREATE DEAL" && <CreateDealForm />}

      </div>

    </div>
  );
};

export default Deal;