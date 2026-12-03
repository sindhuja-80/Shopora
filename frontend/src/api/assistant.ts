import http from "./http";

export interface AssistantHistoryMessage {
  role: "user" | "assistant";
  content: string;
}

interface AssistantChatResponse {
  reply: string;
}

export const sendAssistantMessage = async (
  message: string,
  history: AssistantHistoryMessage[]
): Promise<string> => {
  const { data } = await http.post<AssistantChatResponse>(
    "/api/assistant/chat",
    { message, history: history.slice(-8) },
    { timeout: 75000 }
  );
  return data.reply;
};
