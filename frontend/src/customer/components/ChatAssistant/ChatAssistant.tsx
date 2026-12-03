import React from "react";
import {
  Alert,
  CircularProgress,
  Fab,
  IconButton,
  Paper,
  TextField,
  Tooltip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import {
  sendAssistantMessage,
  type AssistantHistoryMessage,
} from "../../../api/assistant";

interface DisplayMessage extends AssistantHistoryMessage {
  id: number;
}

const ChatAssistant = () => {
  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState("");
  const [messages, setMessages] = React.useState<DisplayMessage[]>([]);
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const conversationRef = React.useRef<HTMLDivElement>(null);
  const nextId = React.useRef(0);

  React.useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || sending) return;

    const currentMessage: DisplayMessage = {
      id: nextId.current++,
      role: "user",
      content: text,
    };
    const history = messages.map(({ role: messageRole, content }) => ({
      role: messageRole,
      content,
    }));
    setMessages((current) => [...current, currentMessage]);
    setInput("");
    setError(null);
    setSending(true);
    try {
      const reply = await sendAssistantMessage(text, history);
      setMessages((current) => [
        ...current,
        { id: nextId.current++, role: "assistant", content: reply },
      ]);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The assistant could not respond. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {open && (
        <Paper
          elevation={8}
          className="fixed bottom-24 right-5 z-50 flex w-[min(24rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-xl"
          sx={{ height: { xs: "min(32rem, calc(100dvh - 8rem))", sm: 520 } }}
          aria-label="Shopora AI assistant"
        >
          <header className="flex items-center justify-between bg-[#00927c] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <SmartToyIcon />
              <div>
                <h2 className="font-semibold">Shopora Assistant</h2>
                <p className="text-xs text-white/85">Product and website help</p>
              </div>
            </div>
            <IconButton
              aria-label="Close assistant"
              size="small"
              onClick={() => setOpen(false)}
              sx={{ color: "white" }}
            >
              <CloseIcon />
            </IconButton>
          </header>

          <div
            ref={conversationRef}
            role="log"
            aria-live="polite"
            aria-label="Chat messages"
            className="flex flex-1 flex-col gap-3 overflow-y-auto bg-gray-50 p-4"
          >
            {messages.length === 0 && (
              <div className="rounded-lg bg-white p-3 text-sm text-gray-700 shadow-sm">
                Ask me about products or using Shopora. I can’t view your
                personal order or payment details.
              </div>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={`max-w-[90%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm ${
                  message.role === "user"
                    ? "self-end bg-teal-700 text-white"
                    : "self-start bg-white text-gray-800 shadow-sm"
                }`}
              >
                {message.content}
              </div>
            ))}
            {sending && (
              <div className="flex items-center gap-2 self-start rounded-lg bg-white px-3 py-2 text-sm text-gray-600 shadow-sm">
                <CircularProgress size={16} aria-label="Assistant is replying" />
                Thinking…
              </div>
            )}
          </div>

          <form
            className="flex items-end gap-2 border-t p-3"
            onSubmit={(event) => {
              event.preventDefault();
              void sendMessage();
            }}
          >
            {error && (
              <Alert
                severity="error"
                className="absolute bottom-20 left-3 right-3"
                onClose={() => setError(null)}
              >
                {error}
              </Alert>
            )}
            <TextField
              fullWidth
              multiline
              maxRows={4}
              size="small"
              label="Message"
              value={input}
              slotProps={{
                htmlInput: {
                  maxLength: 1000,
                  "aria-label": "Chat message",
                },
              }}
              onChange={(event) => setInput(event.target.value)}
              disabled={sending}
              helperText={`${input.length}/1000 · Do not share OTPs or payment details.`}
            />
            <Tooltip title="Send message">
              <span>
                <IconButton
                  type="submit"
                  aria-label="Send message"
                  color="primary"
                  disabled={sending || !input.trim()}
                >
                  <SendIcon />
                </IconButton>
              </span>
            </Tooltip>
          </form>
        </Paper>
      )}
      <Fab
        color="primary"
        aria-label={open ? "Close Shopora assistant" : "Open Shopora assistant"}
        onClick={() => setOpen((current) => !current)}
        className="fixed bottom-5 right-5 z-50"
      >
        {open ? <CloseIcon /> : <SmartToyIcon />}
      </Fab>
    </>
  );
};

export default ChatAssistant;
