import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Address from "./Address";
import {
  addCustomerAddress,
  getCustomerProfile,
} from "../../../api/users";

jest.mock("../../../api/users", () => ({
  addCustomerAddress: jest.fn(),
  getCustomerProfile: jest.fn(),
  updateCustomerAddress: jest.fn(),
}));

const profile = {
  id: 1,
  fullName: "Shopora Customer",
  email: "customer@example.com",
  mobile: "9876543210",
  age: null,
  addresses: [],
};

test("saves a new address from the account addresses page", async () => {
  jest.mocked(getCustomerProfile).mockResolvedValue(profile);
  jest.mocked(addCustomerAddress).mockResolvedValue({
    id: 12,
    name: "Shopora Customer",
    mobile: "9876543210",
    address: "12 MG Road",
    locality: "Central",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560001",
  });

  render(
    <MemoryRouter>
      <Address />
    </MemoryRouter>
  );

  fireEvent.click(await screen.findByRole("button", { name: "Add address" }));
  fireEvent.change(screen.getByLabelText(/Full name/), {
    target: { value: "Shopora Customer" },
  });
  fireEvent.change(screen.getByLabelText(/Mobile number/), {
    target: { value: "9876543210" },
  });
  fireEvent.change(screen.getByLabelText(/^Address/), {
    target: { value: "12 MG Road" },
  });
  fireEvent.change(screen.getByLabelText(/^Locality/), {
    target: { value: "Central" },
  });
  fireEvent.change(screen.getByLabelText(/^City/), {
    target: { value: "Bengaluru" },
  });
  fireEvent.change(screen.getByLabelText(/^State/), {
    target: { value: "Karnataka" },
  });
  fireEvent.change(screen.getByLabelText(/PIN code/), {
    target: { value: "560001" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save address" }));

  await waitFor(() => {
    expect(addCustomerAddress).toHaveBeenCalledWith({
      name: "Shopora Customer",
      mobile: "9876543210",
      address: "12 MG Road",
      locality: "Central",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560001",
    });
  });
  expect(await screen.findByText(/12 MG Road/)).toBeInTheDocument();
});
