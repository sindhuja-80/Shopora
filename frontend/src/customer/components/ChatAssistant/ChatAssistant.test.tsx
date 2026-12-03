import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { sendAssistantMessage } from "../../../api/assistant";
import ChatAssistant from "./ChatAssistant";

jest.mock("../../../api/assistant", () => ({
  sendAssistantMessage: jest.fn(),
}));

test("allows signed-out visitors to ask product questions", async () => {
  jest.mocked(sendAssistantMessage).mockResolvedValue("Jeans are available.");
  render(
    <MemoryRouter>
      <ChatAssistant />
    </MemoryRouter>
  );

  fireEvent.click(screen.getByRole("button", { name: "Open Shopora assistant" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Chat message" }), {
    target: { value: "Show me jeans" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));

  expect(await screen.findByText("Jeans are available.")).toBeInTheDocument();
  expect(sendAssistantMessage).toHaveBeenCalledWith("Show me jeans", []);
});
