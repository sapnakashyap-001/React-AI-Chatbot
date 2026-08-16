import { useEffect, useRef, useState } from "react";
import "./App.css";
import { URL } from "./constants";
import Answers from "./components/Answers";

function App() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const chatEndRef = useRef(null);

  const [chats, setChats] = useState(() => {
    const savedChats = localStorage.getItem("chatHistory");
    return savedChats ? JSON.parse(savedChats) : [];
  });

  const [currentChatId, setCurrentChatId] = useState(null);

  // Save chat history
  useEffect(() => {
    localStorage.setItem("chatHistory", JSON.stringify(chats));
  }, [chats]);

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [result, loading]);

  // Ask AI
  const askQuestion = async () => {
    if (!question.trim() || loading) return;

    const currentQuestion = question;

    setLoading(true);
    setError("");

    try {
      const payload = {
        contents: [
          {
            parts: [
              {
                text: `
You are an AI assistant.

Answer the user's question in this JSON format:

{
  "answer": [
    "first point",
    "second point",
    "third point"
  ]
}

Rules:
- Keep answers short and clear.
- Each point should be separate.
- Do not return one long paragraph.
- Do not use Markdown symbols.
- Do not use *, # or quotes around text.
- Keep headings as separate points.
- For code, keep the code as one item.
- Return only valid JSON.

User question:
${currentQuestion}
`,
              },
            ],
          },
        ],
      };

      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      console.log("Status:", response.status);

      const data = await response.json();

      if (!response.ok || !data.candidates) {
        console.log("API Error:", data);
        throw new Error("API request failed");
      }

      let dataString = data.candidates[0].content.parts[0].text;

      // Remove JSON formatting
      dataString = dataString
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      let answerData;

      try {
        answerData = JSON.parse(dataString);
      } catch {
        answerData = {
          answer: [dataString],
        };
      }

      let answers = answerData.answer || [];

      // Clean remaining formatting
      answers = answers
        .map((item) =>
          item
            .replace(/^#+\s*/, "")
            .replace(/^\*\*\s*/, "")
            .replace(/\*\*$/g, "")
            .replace(/^\*\s*/, "")
            .replace(/\*$/g, "")
            .replace(/^[-]\s*/, "")
            .replace(/^["']|["']$/g, "")
            .trim()
        )
        .filter((item) => item !== "");

      // Add question and answer
      const newResult = [
        ...result,
        {
          type: "q",
          text: currentQuestion,
        },
        {
          type: "a",
          text: answers,
        },
      ];

      setResult(newResult);

      // Create new chat
      if (!currentChatId) {
        const newChat = {
          id: Date.now(),
          title: currentQuestion,
          messages: newResult,
        };

        setChats((prev) => [...prev, newChat]);
        setCurrentChatId(newChat.id);
      } else {
        // Update existing chat
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === currentChatId
              ? {
                  ...chat,
                  messages: newResult,
                }
              : chat
          )
        );
      }

      setQuestion("");
    } catch (error) {
      console.log("Error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // New chat
  const newChat = () => {
    setResult([]);
    setQuestion("");
    setCurrentChatId(null);
    setError("");
  };

  // Open previous chat
  const openChat = (chat) => {
    setResult(chat.messages);
    setCurrentChatId(chat.id);
    setQuestion("");
    setError("");
  };

  // Delete one chat
  const deleteChat = (id) => {
    setChats((prev) => prev.filter((chat) => chat.id !== id));

    if (currentChatId === id) {
      setResult([]);
      setCurrentChatId(null);
    }
  };

  // Delete all chats
  const deleteAllChats = () => {
    setChats([]);
    setResult([]);
    setCurrentChatId(null);
    localStorage.removeItem("chatHistory");
  };

  return (
    <div className="grid grid-cols-5 h-screen bg-zinc-900">

      {/* SIDEBAR */}
      <div className="col-span-1 bg-zinc-800 text-white p-4 flex flex-col">

        <h1 className="text-xl font-bold mb-5">
          AI Chatbot
        </h1>

        {/* NEW CHAT */}
        <button
          onClick={newChat}
          className="w-full bg-blue-600 hover:bg-blue-700 rounded-lg py-2 mb-6"
        >
          + New Chat
        </button>

        {/* HISTORY */}
        <h2 className="text-zinc-400 text-sm mb-3">
          Chat History
        </h2>

        <div className="flex-1 overflow-y-auto">

          {chats.length === 0 ? (
            <p className="text-zinc-500 text-sm">
              No chats yet
            </p>
          ) : (
            chats.map((chat) => (
              <div
                key={chat.id}
                className={`group flex items-center justify-between rounded-lg mb-2 p-2 cursor-pointer hover:bg-zinc-700 ${
                  currentChatId === chat.id
                    ? "bg-zinc-700"
                    : ""
                }`}
              >

                <button
                  onClick={() => openChat(chat)}
                  className="text-left truncate flex-1 text-sm"
                >
                  {chat.title}
                </button>

                <button
                  onClick={() => deleteChat(chat.id)}
                  className="ml-2 text-zinc-400 hover:text-red-400"
                >
                  🗑
                </button>

              </div>
            ))
          )}

        </div>

        {/* DELETE ALL */}
        {chats.length > 0 && (
          <button
            onClick={deleteAllChats}
            className="text-sm text-red-400 hover:text-red-300 mt-4"
          >
            Delete all chats
          </button>
        )}

      </div>

      {/* MAIN CHAT */}
      <div className="col-span-4 flex flex-col justify-center items-center">

        {/* CHAT AREA */}
        <div className="container h-110 overflow-y-auto px-5">

          {/* EMPTY SCREEN */}
          {result.length === 0 && !loading && (
            <div className="text-white text-3xl font-semibold text-center mt-20">
              How can I help you?
            </div>
          )}

          {/* MESSAGES */}
          {result.map((item, index) => (

            <div
              key={index}
              className="text-left p-2"
            >

              {/* QUESTION */}
              {item.type === "q" && (
                <div className="flex justify-end mb-3">

                  <div className="bg-blue-600 text-white rounded-2xl px-4 py-3 max-w-[70%]">
                    {item.text}
                  </div>

                </div>
              )}

              {/* ANSWER */}
              {item.type === "a" && (
                <div className="mb-6">

                  {item.text.map((answer, answerIndex) => (
                    <Answers
                      key={answerIndex}
                      ans={answer}
                      index={answerIndex}
                    />
                  ))}

                </div>
              )}

            </div>

          ))}

          {/* LOADING */}
          {loading && (
            <div className="text-zinc-400 text-left p-3">
              AI is thinking...
            </div>
          )}

          {/* AUTO SCROLL TARGET */}
          <div ref={chatEndRef} />

        </div>

        {/* ERROR */}
        {error && (
          <p className="text-red-400 text-sm mb-2">
            {error}
          </p>
        )}

        {/* INPUT */}
        <div className="bg-zinc-800 w-1/2 text-white m-auto rounded-4xl p-1 flex gap-3 border border-zinc-400">

          <input
            type="text"
            value={question}
            disabled={loading}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                askQuestion();
              }
            }}
            className="flex-1 bg-transparent outline-none px-3 disabled:opacity-50"
            placeholder="ASK ME ANYTHING"
          />

          <button
            onClick={askQuestion}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-600 px-5 py-2 rounded-full"
          >
            {loading ? "Thinking..." : "Ask"}
          </button>

        </div>

      </div>

    </div>
  );
}

export default App;