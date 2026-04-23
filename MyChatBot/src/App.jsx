import ChatBot from "react-chatbotify";

const OPERATIONS = {
  multiply: { label: "✖ Multiply", symbol: "×", endpoint: "/multiply" },
  add:      { label: "➕ Add",      symbol: "+", endpoint: "/add"      },
};

const styles = {
  chatWindowStyle: {
    fontFamily: "'DM Mono', monospace",
    background: "#0f0f0f",
    borderRadius: "16px",
    border: "1px solid #2a2a2a",
    boxShadow: "0 0 40px rgba(168,85,247,0.15)",
  },
  headerStyle: {
    background: "#0f0f0f",
    borderBottom: "1px solid #2a2a2a",
    color: "#a855f7",
    fontFamily: "'DM Mono', monospace",
    fontWeight: "700",
    letterSpacing: "0.08em",
    fontSize: "13px",
    textTransform: "uppercase",
  },
  botBubbleStyle: {
    background: "#1a1a1a",
    color: "#e2e8f0",
    border: "1px solid #2a2a2a",
    fontFamily: "'DM Mono', monospace",
    fontSize: "14px",
    borderRadius: "12px 12px 12px 2px",
  },
  userBubbleStyle: {
    background: "#a855f7",
    color: "#fff",
    fontFamily: "'DM Mono', monospace",
    fontSize: "14px",
    borderRadius: "12px 12px 2px 12px",
  },
  chatInputStyle: {
    background: "#1a1a1a",
    color: "#e2e8f0",
    border: "1px solid #2a2a2a",
    fontFamily: "'DM Mono', monospace",
    fontSize: "14px",
  },
  sendButtonStyle: {
    background: "#a855f7",
    borderRadius: "8px",
  },
};

// Simple state stored outside the flow
const state = {
  operation: null,
  firstNumber: null,
};

const flow = {
  start: {
    message: "Hey! 👋 I'm your math assistant.\n\nWhich operation do you want to perform?",
    options: ["✖ Multiply", "➕ Add"],
    chatDisabled: true,
    path: (params) => {
      state.operation = params.userInput === "✖ Multiply"
        ? OPERATIONS.multiply
        : OPERATIONS.add;
      state.firstNumber = null;
      return "ask_first";
    },
  },

  ask_first: {
    message: () => `Got it — ${state.operation.label}!\n\nEnter your first number:`,
    path: (params) => {
      const a = parseFloat(params.userInput);
      if (isNaN(a)) return "ask_first";
      state.firstNumber = a;
      return "ask_second";
    },
  },

  ask_second: {
    message: () => `First number: ${state.firstNumber} ✓\n\nNow enter your second number:`,
    path: (params) => {
      const b = parseFloat(params.userInput);
      if (isNaN(b)) return "ask_second";
      return "calculate";
    },
  },

  calculate: {
    message: async (params) => {
      try {
        const a = state.firstNumber;
        const b = parseFloat(params.userInput);

        const res = await fetch(`http://localhost:5000${state.operation.endpoint}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ a, b }),
        });

        if (!res.ok) throw new Error(`Server error: ${res.status}`);

        const data = await res.json();

        return `${a} ${state.operation.symbol} ${b} = ${data.result}\n\nWant to do another calculation?`;
      } catch (err) {
        console.error("Fetch error:", err);
        return `⚠️ API call failed: ${err.message}\n\nMake sure Flask is running on port 5000.`;
      }
    },
    options: ["✖ Multiply", "➕ Add", "Nope, I'm done!"],
    chatDisabled: true,
    path: (params) => {
      if (params.userInput === "Nope, I'm done!") return "done";
      state.operation = params.userInput === "✖ Multiply"
        ? OPERATIONS.multiply
        : OPERATIONS.add;
      state.firstNumber = null;
      return "ask_first";
    },
  },

  done: {
    message: "Thanks for using Math Bot! Refresh to start over. 👋",
    chatDisabled: true,
  },
};

export default function App() {
  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;700&display=swap"
        rel="stylesheet"
      />
      <div
        style={{
          minHeight: "100vh",
          background: "#070707",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <div style={{ position: "relative" }}>
          <div
            style={{
              position: "absolute",
              inset: "-40px",
              background:
                "radial-gradient(ellipse at center, rgba(168,85,247,0.12) 0%, transparent 70%)",
              pointerEvents: "none",
              zIndex: 0,
            }}
          />
          <div style={{ position: "relative", zIndex: 1 }}>
            <ChatBot
              settings={{
                general: { embedded: true },
                header: { title: "◈ MATH BOT" },
                chatHistory: { disabled: true },
              }}
              styles={styles}
              flow={flow}
            />
          </div>
        </div>
      </div>
    </>
  );
}
