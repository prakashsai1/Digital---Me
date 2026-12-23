
import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./Companion.css";
import { apiFetch } from "../services/api";

const SESSION_KEY = "digital_me_session_id";

function Companion({ onLogout, user }) {
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [sessionId, setSessionId] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [error, setError] = useState("");
  const [activeView, setActiveView] = useState("chat");
  const [goals, setGoals] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedGoalId, setSelectedGoalId] = useState(null);
  const [goalsLoading, setGoalsLoading] = useState(false);
  const [goalFormOpen, setGoalFormOpen] = useState(false);
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [goalForm, setGoalForm] = useState({ title: "", description: "", target_date: "" });
  const [taskForm, setTaskForm] = useState({ title: "", description: "", priority: "medium", due_date: "" });
  const [learningEntries, setLearningEntries] = useState([]);
  const [learningSummary, setLearningSummary] = useState({ session_count: 0, total_minutes: 0, active_days: 0 });
  const [achievements, setAchievements] = useState([]);
  const [learningLoading, setLearningLoading] = useState(false);
  const [learningForm, setLearningForm] = useState({ topic: "", category: "General", learning_date: new Date().toISOString().slice(0, 10), duration_minutes: "30", notes: "" });
  const [editingLearningId, setEditingLearningId] = useState(null);
  const [learningSaving, setLearningSaving] = useState(false);
  const learningSaveInProgressRef = useRef(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [documentUploading, setDocumentUploading] = useState(false);
  const [documentError, setDocumentError] = useState("");
  const [documentSuccess, setDocumentSuccess] = useState("");
  const documentInputRef = useRef(null);

  const messagesEndRef = useRef(null);
  const initializedRef = useRef(false);

  // Format message timestamps
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "";

    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // Automatically scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  // Initialize the application
  useEffect(() => {
    if (initializedRef.current) return;

    initializedRef.current = true;
    initializeApp();
  }, []);

  // Load conversations and restore the last active chat
  const initializeApp = async () => {
    try {
      setError("");

      const savedSession = localStorage.getItem(SESSION_KEY);

      const response = await apiFetch(`/conversations`);

      if (!response.ok) {
        throw new Error("Could not load conversations.");
      }

      const data = await response.json();
      const chatList = data.conversations || [];

      setConversations(chatList);

      if (
        savedSession &&
        chatList.some((chat) => chat.session_id === savedSession)
      ) {
        await openConversation(savedSession);
      } else if (chatList.length > 0) {
        await openConversation(chatList[0].session_id);
      } else {
        await createNewChat();
      }
    } catch (error) {
      console.error("Initialization error:", error);
      setError(error.message);
      setHistoryLoaded(true);
    }
  };

  // Refresh sidebar conversation list
  const loadConversations = async () => {
    try {
      const response = await apiFetch(`/conversations`);

      if (!response.ok) {
        throw new Error("Could not load conversations.");
      }

      const data = await response.json();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error("Conversation list error:", error);
      setError(error.message);
    }
  };

  // Create a new conversation
  const createNewChat = async () => {
    if (loading) return;

    try {
      setError("");
      setHistoryLoaded(false);

      const response = await apiFetch(`/conversations`, {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not create a new chat.");
      }

      setSessionId(data.session_id);
      localStorage.setItem(SESSION_KEY, data.session_id);

      setMessages([]);
      setInput("");
      setHistoryLoaded(true);

      await loadConversations();
    } catch (error) {
      console.error("New chat error:", error);
      setError(error.message);
      setHistoryLoaded(true);
    }
  };

  // Open a saved conversation
  const openConversation = async (id) => {
    if (loading) return;

    setError("");
    setHistoryLoaded(false);
    setMessages([]);
    setSessionId(id);

    localStorage.setItem(SESSION_KEY, id);

    try {
      const response = await apiFetch(
        `/chat/history/${id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not load this chat.");
      }

      setMessages(data.messages || []);
    } catch (error) {
      console.error("History error:", error);
      setError(error.message);
    } finally {
      setHistoryLoaded(true);
    }
  };

  // Rename a conversation
  const renameConversation = async (id, currentTitle) => {
    const newTitle = window.prompt(
      "Enter a new conversation name:",
      currentTitle
    );

    if (newTitle === null) return;

    const title = newTitle.trim();

    if (!title || title.length > 100) {
      alert("Please enter a title between 1 and 100 characters.");
      return;
    }

    try {
      setError("");

      const response = await apiFetch(
        `/conversations/${id}?title=${encodeURIComponent(title)}`,
        {
          method: "PATCH",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not rename conversation.");
      }

      await loadConversations();
    } catch (error) {
      console.error("Rename error:", error);
      setError(error.message);
    }
  };

  // Delete a conversation
  const deleteConversation = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation? This cannot be undone."
    );

    if (!confirmed) return;

    try {
      setError("");

      const response = await apiFetch(
        `/conversations/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not delete conversation.");
      }

      const remaining = conversations.filter(
        (chat) => chat.session_id !== id
      );

      setConversations(remaining);

      if (sessionId === id) {
        localStorage.removeItem(SESSION_KEY);
        setMessages([]);
        setSessionId("");

        if (remaining.length > 0) {
          await openConversation(remaining[0].session_id);
        } else {
          await createNewChat();
        }
      } else {
        await loadConversations();
      }
    } catch (error) {
      console.error("Delete error:", error);
      setError(error.message);
    }
  };

  // Load goals and their task summaries from the backend
  const loadGoals = async (preferredGoalId = selectedGoalId) => {
    setGoalsLoading(true);
    setError("");
    try {
      const response = await apiFetch(`/goals`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not load goals.");
      const goalList = data.goals || [];
      setGoals(goalList);
      const nextId = goalList.some((goal) => goal.id === preferredGoalId)
        ? preferredGoalId
        : goalList[0]?.id ?? null;
      setSelectedGoalId(nextId);
      if (nextId !== null) await loadGoalTasks(nextId);
      else setTasks([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setGoalsLoading(false);
    }
  };

  const loadGoalTasks = async (goalId) => {
    if (!goalId) { setTasks([]); return; }
    try {
      const response = await apiFetch(`/goals/${goalId}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not load goal tasks.");
      setTasks(data.goal?.tasks || []);
      setGoals((previous) => previous.map((goal) =>
        goal.id === goalId ? { ...goal, ...data.goal } : goal
      ));
    } catch (err) {
      setError(err.message);
    }
  };

  const openGoalsView = async () => {
    setActiveView("goals");
    await loadGoals();
  };

  const loadLearning = async () => {
    setLearningLoading(true);
    setError("");
    try {
      const response = await apiFetch(`/learning`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not load learning records.");
      setLearningEntries(data.entries || []);
      setLearningSummary(data.summary || { session_count: 0, total_minutes: 0, active_days: 0 });
      setAchievements(data.achievements || []);
    } catch (err) { setError(err.message); }
    finally { setLearningLoading(false); }
  };

  const openLearningView = async () => {
    setActiveView("learning");
    await loadLearning();
  };

  const loadDashboard = async () => {
    setDashboardLoading(true);
    setError("");
    try {
      const response = await apiFetch(`/dashboard/analytics`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not load dashboard analytics.");
      setDashboardData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setDashboardLoading(false);
    }
  };

  const openDashboardView = async () => {
    setActiveView("dashboard");
    await loadDashboard();
  };

  const startEditLearningEntry = (entry) => {
    setEditingLearningId(entry.id);
    setLearningForm({ topic: entry.topic, category: entry.category, learning_date: entry.learning_date, duration_minutes: String(entry.duration_minutes), notes: entry.notes || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveLearningEntry = async (event) => {
    event.preventDefault();

    // Prevent rapid double-clicks or duplicate form submissions.
    if (learningSaveInProgressRef.current) return;
    learningSaveInProgressRef.current = true;
    setLearningSaving(true);

    try {
      setError("");

      // Capture the editing ID before the request starts.
      const entryId = editingLearningId;
      const editing = entryId !== null && entryId !== undefined;

      const payload = {
        topic: learningForm.topic.trim(),
        category: learningForm.category.trim() || "General",
        learning_date: learningForm.learning_date,
        duration_minutes: Number(learningForm.duration_minutes) || 0,
        notes: learningForm.notes.trim(),
      };

      if (!payload.topic) {
        throw new Error("Please enter what you learned.");
      }

      const response = await apiFetch(
        `/learning${editing ? `/${entryId}` : ""}`,
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not save learning session.");
      }

      setEditingLearningId(null);
      setLearningForm({
        topic: "",
        category: "General",
        learning_date: new Date().toISOString().slice(0, 10),
        duration_minutes: "30",
        notes: "",
      });

      await loadLearning();
    } catch (err) {
      setError(err.message);
    } finally {
      learningSaveInProgressRef.current = false;
      setLearningSaving(false);
    }
  };

  const cancelLearningEdit = () => {
    setEditingLearningId(null);
    setLearningForm({ topic: "", category: "General", learning_date: new Date().toISOString().slice(0, 10), duration_minutes: "30", notes: "" });
  };

  const deleteLearningEntry = async (entry) => {
    if (!window.confirm(`Delete the learning record “${entry.topic}”?`)) return;
    try {
      const response = await apiFetch(`/learning/${entry.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not delete learning record.");
      await loadLearning();
    } catch (err) { setError(err.message); }
  };

  const createGoal = async (event) => {
    event.preventDefault();
    try {
      setError("");
      const response = await apiFetch(`/goals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: goalForm.title.trim(),
          description: goalForm.description.trim(),
          target_date: goalForm.target_date || null,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not create goal.");
      setGoalForm({ title: "", description: "", target_date: "" });
      setGoalFormOpen(false);
      await loadGoals(data.goal?.id ?? null);
    } catch (err) { setError(err.message); }
  };

  const editGoal = async (goal) => {
    const title = window.prompt("Goal title:", goal.title);
    if (title === null) return;
    const description = window.prompt("Goal description:", goal.description || "");
    if (description === null) return;
    const targetDate = window.prompt("Target date (YYYY-MM-DD), leave blank to clear:", goal.target_date || "");
    if (targetDate === null) return;
    try {
      const response = await apiFetch(`/goals/${goal.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), description: description.trim(), target_date: targetDate.trim() || null }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not update goal.");
      await loadGoals(goal.id);
    } catch (err) { setError(err.message); }
  };

  const deleteGoal = async (goal) => {
    if (!window.confirm(`Delete “${goal.title}”? Its tasks will remain as unassigned tasks.`)) return;
    try {
      const response = await apiFetch(`/goals/${goal.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not delete goal.");
      await loadGoals(null);
    } catch (err) { setError(err.message); }
  };

  const createTask = async (event) => {
    event.preventDefault();
    if (!selectedGoalId) return;
    try {
      setError("");
      const response = await apiFetch(`/tasks`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal_id: selectedGoalId,
          title: taskForm.title.trim(),
          description: taskForm.description.trim(),
          priority: taskForm.priority,
          due_date: taskForm.due_date || null,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not create task.");
      setTaskForm({ title: "", description: "", priority: "medium", due_date: "" });
      setTaskFormOpen(false);
      await loadGoals(selectedGoalId);
    } catch (err) { setError(err.message); }
  };

  const changeTaskStatus = async (task, status) => {
    try {
      const response = await apiFetch(`/tasks/${task.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not update task.");
      await loadGoals(selectedGoalId);
    } catch (err) { setError(err.message); }
  };

  const editTask = async (task) => {
    const title = window.prompt("Task title:", task.title);
    if (title === null) return;
    const description = window.prompt("Task description:", task.description || "");
    if (description === null) return;
    const priority = window.prompt("Priority (low, medium, high):", task.priority || "medium");
    if (priority === null) return;
    if (!["low", "medium", "high"].includes(priority.trim().toLowerCase())) {
      alert("Priority must be low, medium, or high."); return;
    }
    const dueDate = window.prompt("Due date (YYYY-MM-DD), leave blank to clear:", task.due_date || "");
    if (dueDate === null) return;
    try {
      const response = await apiFetch(`/tasks/${task.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), description: description.trim(), priority: priority.trim().toLowerCase(), due_date: dueDate.trim() || null }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not update task.");
      await loadGoals(selectedGoalId);
    } catch (err) { setError(err.message); }
  };

  const deleteTask = async (task) => {
    if (!window.confirm(`Delete task “${task.title}”?`)) return;
    try {
      const response = await apiFetch(`/tasks/${task.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not delete task.");
      await loadGoals(selectedGoalId);
    } catch (err) { setError(err.message); }
  };

  // Load documents belonging to the signed-in user.
  const loadDocuments = async () => {
    setDocumentsLoading(true);
    setDocumentError("");
    try {
      const response = await apiFetch("/documents");
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not load documents.");
      setDocuments(data.documents || []);
    } catch (err) {
      setDocumentError(err.message);
    } finally {
      setDocumentsLoading(false);
    }
  };

  const openDocumentsView = async () => {
    setActiveView("documents");
    setDocumentSuccess("");
    await loadDocuments();
  };

  const uploadDocument = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();
    if (!["pdf", "docx"].includes(extension)) {
      setDocumentError("Only PDF and DOCX files are supported.");
      event.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setDocumentError("The maximum file size is 10 MB.");
      event.target.value = "";
      return;
    }

    setDocumentUploading(true);
    setDocumentError("");
    setDocumentSuccess("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await apiFetch("/documents/upload", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Document upload failed.");
      setDocumentSuccess(`${data.document?.filename || file.name} uploaded and processed successfully.`);
      await loadDocuments();
      await loadDashboard();
    } catch (err) {
      setDocumentError(err.message);
    } finally {
      setDocumentUploading(false);
      event.target.value = "";
    }
  };

  const deleteDocument = async (document) => {
    if (!window.confirm(`Delete "${document.filename}"? This also removes its searchable text.`)) return;
    setDocumentError("");
    setDocumentSuccess("");
    try {
      const response = await apiFetch(`/documents/${document.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not delete document.");
      setDocumentSuccess(`${document.filename} deleted.`);
      await loadDocuments();
      await loadDashboard();
    } catch (err) {
      setDocumentError(err.message);
    }
  };

  // Send a message to DIGITAL ME
  const handleSend = async () => {
    const userMessage = input.trim();

    if (
      !userMessage ||
      loading ||
      !sessionId ||
      !historyLoaded
    ) {
      return;
    }

    const isFirstMessage = messages.length === 0;
    const messageTime = new Date().toISOString();

    setError("");

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        text: userMessage,
        created_at: messageTime,
      },
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await apiFetch(`/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          session_id: sessionId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Something went wrong.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: data.reply,
          created_at: new Date().toISOString(),
        },
      ]);

      // Give the first conversation a meaningful title
      if (isFirstMessage) {
        const title = userMessage.slice(0, 40);

        try {
          const renameResponse = await apiFetch(
            `/conversations/${sessionId}?title=${encodeURIComponent(title)}`,
            {
              method: "PATCH",
            }
          );

          if (!renameResponse.ok) {
            console.error("Could not update conversation title.");
          }
        } catch (error) {
          console.error("Title update error:", error);
        }
      }

      await loadConversations();
    } catch (error) {
      console.error("Chat error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Export conversation as a text file
  const exportConversation = async () => {
    if (!sessionId || messages.length === 0) return;

    try {
      setError("");

      const response = await apiFetch(
        `/chat/export/${sessionId}`
      );

      if (!response.ok) {
        let message = "Could not export this conversation.";

        try {
          const data = await response.json();
          message = data.detail || message;
        } catch {
          // Keep the default message.
        }

        throw new Error(message);
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "digital_me_conversation.txt";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Export error:", error);
      setError(error.message);
    }
  };

  // Press Enter to send a message
  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  // Render Markdown messages and copyable code blocks
  const renderMessage = (message, index) => (
    <div
      className={`message ${
        message.role === "user"
          ? "user-message"
          : "assistant-message"
      }`}
      key={message.id || `${message.role}-${index}`}
    >
      <div className="message-content">
        {message.role === "user" ? (
          message.text
        ) : (
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              pre({ children, ...props }) {
                const codeElement = Array.isArray(children)
                  ? children[0]
                  : children;

                const code = String(
                  codeElement?.props?.children ?? ""
                ).replace(/\n$/, "");

                const language =
                  /language-(\w+)/.exec(
                    codeElement?.props?.className || ""
                  )?.[1] || "code";

                return (
                  <div className="code-block-wrapper">
                    <div className="code-block-header">
                      <span>{language}</span>

                      <button
                        className="copy-code-button"
                        onClick={() => {
                          navigator.clipboard
                            .writeText(code)
                            .catch((error) =>
                              console.error("Copy failed:", error)
                            );
                        }}
                      >
                        Copy code
                      </button>
                    </div>

                    <pre {...props}>
                      <code>{code}</code>
                    </pre>
                  </div>
                );
              },
            }}
          >
            {message.text}
          </ReactMarkdown>
        )}
      </div>

      {message.created_at && (
        <span className="message-meta">
          {formatTimestamp(message.created_at)}
        </span>
      )}
    </div>
  );

  return (
    <div className="companion-layout">

      {/* SIDEBAR */}
      <aside
        className={`conversation-sidebar ${
          sidebarOpen ? "" : "sidebar-closed"
        }`}
      >
        <div className="sidebar-top">
          <h2>DIGITAL ME</h2>

          <button
            className="new-chat-button"
            onClick={createNewChat}
            disabled={loading}
          >
            <span>＋</span> New Chat
          </button>
        </div>

        <div className="history-heading">
          Your conversations
        </div>

        <div className="conversation-list">
          {conversations.map((chat) => (
            <div
              className={`conversation-item ${
                sessionId === chat.session_id ? "active" : ""
              }`}
              key={chat.session_id}
            >
              <button
                className="conversation-title"
                onClick={() =>
                  openConversation(chat.session_id)
                }
                disabled={loading}
                title={chat.title}
              >
                {chat.title}
              </button>

              <div className="conversation-actions">
                <button
                  title="Rename conversation"
                  onClick={() =>
                    renameConversation(
                      chat.session_id,
                      chat.title
                    )
                  }
                  disabled={loading}
                >
                  ✎
                </button>

                <button
                  title="Delete conversation"
                  onClick={() =>
                    deleteConversation(chat.session_id)
                  }
                  disabled={loading}
                >
                  ×
                </button>
              </div>
            </div>
          ))}

          {conversations.length === 0 && (
            <p className="empty-history">
              No conversations yet.
            </p>
          )}
        </div>

        <div className="sidebar-footer">
          <span>AI-Powered Personal Assistant</span>
          {user && (
            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
              <span style={{ fontSize: 12, color: "#aaa0b8", overflowWrap: "anywhere" }}>
                Signed in as {user.full_name || user.email}
              </span>
              <button
                type="button"
                className="goal-secondary-button"
                onClick={onLogout}
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* MAIN CHAT AREA */}
      <main className="companion-main">

        <div className="companion-header">
          <button
            className="sidebar-toggle"
            onClick={() =>
              setSidebarOpen((previous) => !previous)
            }
            title="Toggle sidebar"
          >
            ☰
          </button>

          <h1>{activeView === "chat" ? "AI Companion" : activeView === "goals" ? "Goals & Tasks" : activeView === "learning" ? "Learning & Achievements" : activeView === "documents" ? "Documents" : "Dashboard & Analytics"}</h1>
          <p>{activeView === "chat" ? "Your personal AI assistant" : activeView === "goals" ? "Plan your goals, manage tasks and track progress" : activeView === "learning" ? "Track your learning journey" : activeView === "documents" ? "Upload and manage your personal documents" : "See your DIGITAL ME progress at a glance"}</p>
        </div>

        <div className="companion-tabs">
          <button className={activeView === "chat" ? "active" : ""} onClick={() => setActiveView("chat")}>AI Chat</button>
          <button className={activeView === "goals" ? "active" : ""} onClick={openGoalsView}>Goals & Tasks</button>
          <button className={activeView === "learning" ? "active" : ""} onClick={openLearningView}>Learning</button>
          <button className={activeView === "documents" ? "active" : ""} onClick={openDocumentsView}>Documents</button>
          <button className={activeView === "dashboard" ? "active" : ""} onClick={openDashboardView}>Dashboard</button>
        </div>

        {activeView === "chat" ? (
        /* CHAT CARD */
        <div className="chat-card">

          {/* CHAT TOOLBAR */}
          <div className="chat-toolbar">
            <button
              className="export-chat-button"
              onClick={exportConversation}
              disabled={!sessionId || messages.length === 0}
              title="Download this conversation as a text file"
            >
              ↓ Export Chat
            </button>
          </div>

          {/* CHAT MESSAGES */}
          <div className="chat-messages">

            {!historyLoaded ? (
              <div className="welcome-message">
                <p>Loading your conversation...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="welcome-message">
                <h2>Welcome to DIGITAL ME</h2>

                <p>
                  Ask me anything. Let's learn and build together!
                </p>
              </div>
            ) : (
              messages.map((message, index) =>
                renderMessage(message, index)
              )
            )}

            {loading && (
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* ERROR NOTIFICATION */}
          {error && (
            <div className="chat-error" role="alert">
              {error}
            </div>
          )}

          {/* MESSAGE INPUT */}
          <div className="chat-input-area">
            <textarea
              className="chat-input"
              placeholder="Message DIGITAL ME..."
              value={input}
              onChange={(event) =>
                setInput(event.target.value)
              }
              onKeyDown={handleKeyDown}
              rows="1"
              disabled={!historyLoaded || loading}
            />

            <button
              className="send-button"
              onClick={handleSend}
              disabled={
                !input.trim() ||
                loading ||
                !historyLoaded ||
                !sessionId
              }
            >
              {loading ? "Sending..." : "Send"}
            </button>
          </div>

        </div>
        ) : activeView === "documents" ? (
          <section className="goals-workspace">
            <div className="goals-heading-row">
              <div>
                <h2>Your Documents</h2>
                <p>Upload PDF or DOCX files so DIGITAL ME can use their contents when answering your questions.</p>
              </div>
              <button
                type="button"
                className="goal-primary-button"
                onClick={() => documentInputRef.current?.click()}
                disabled={documentUploading}
              >
                {documentUploading ? "Uploading..." : "＋ Upload Document"}
              </button>
              <input
                ref={documentInputRef}
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={uploadDocument}
                style={{ display: "none" }}
              />
            </div>

            <p style={{ color: "#aaa0b8", fontSize: 13, marginTop: 0 }}>
              Supported formats: PDF and DOCX · Maximum size: 10 MB
            </p>
            {documentError && <div className="chat-error" role="alert">{documentError}</div>}
            {documentSuccess && <div role="status" style={{ background: "#173326", border: "1px solid #286344", color: "#a8efc5", borderRadius: 10, padding: 12, margin: "12px 0" }}>{documentSuccess}</div>}

            <div className="goals-heading-row" style={{ marginTop: 24 }}>
              <div><h3>Uploaded files ({documents.length})</h3></div>
              <button type="button" className="goal-secondary-button" onClick={loadDocuments} disabled={documentsLoading}>
                {documentsLoading ? "Refreshing..." : "↻ Refresh"}
              </button>
            </div>

            {documentsLoading ? (
              <p className="goals-empty">Loading documents...</p>
            ) : documents.length === 0 ? (
              <div className="goals-empty">
                <h3>No documents uploaded yet</h3>
                <p>Upload a PDF or DOCX file to start asking DIGITAL ME questions about it.</p>
              </div>
            ) : (
              <div className="goal-task-list">
                {documents.map((document) => (
                  <article className="goal-task-card" key={document.id}>
                    <div className="task-main">
                      <h4>📄 {document.filename}</h4>
                      <div className="task-meta">
                        <span>{String(document.file_type || "").toUpperCase()}</span>
                        <span>{(document.file_size / 1024).toFixed(1)} KB</span>
                        <span>{document.chunk_count} searchable sections</span>
                        <span>{document.status}</span>
                      </div>
                    </div>
                    <div className="task-controls">
                      <button type="button" className="goal-danger-button" onClick={() => deleteDocument(document)}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
            <p style={{ color: "#aaa0b8", fontSize: 13, marginTop: 20 }}>
              Tip: After uploading, return to AI Chat and ask a question that refers to your document.
            </p>
          </section>
        ) : activeView === "dashboard" ? (
          <section className="goals-workspace">
            <div className="goals-heading-row">
              <div><h2>Dashboard Overview</h2><p>Your activity and progress across DIGITAL ME.</p></div>
              <button type="button" className="goal-secondary-button" onClick={loadDashboard} disabled={dashboardLoading}>{dashboardLoading ? "Refreshing..." : "↻ Refresh"}</button>
            </div>
            {error && <div className="chat-error" role="alert">{error}</div>}
            {dashboardLoading && !dashboardData ? <p className="goals-empty">Loading dashboard analytics...</p> : dashboardData ? <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(155px, 1fr))", gap: 12, margin: "18px 0" }}>
                {[
                  ["Conversations", dashboardData.overview.conversations],
                  ["Messages", dashboardData.overview.messages],
                  ["Memories", dashboardData.overview.memories],
                  ["Documents", dashboardData.overview.documents],
                  ["Goals", dashboardData.overview.goals],
                  ["Tasks", dashboardData.overview.tasks],
                ].map(([label, value]) => <div key={label} style={{ background: "#211a2c", border: "1px solid #3b2d4d", borderRadius: 12, padding: 16 }}><strong style={{ display: "block", fontSize: 26, color: "#c9a8ff" }}>{value}</strong><span style={{ color: "#aaa0b8", fontSize: 13 }}>{label}</span></div>)}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16, marginTop: 18 }}>
                <div style={{ background: "#17121f", border: "1px solid #3b2d4d", borderRadius: 12, padding: 18 }}>
                  <h3 style={{ marginTop: 0 }}>Learning progress</h3>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                    {[["Sessions", dashboardData.learning.session_count], ["Minutes", dashboardData.learning.total_minutes], ["Active days", dashboardData.learning.active_days]].map(([label, value]) => <div key={label}><strong style={{ display: "block", color: "#c9a8ff", fontSize: 22 }}>{value}</strong><small style={{ color: "#aaa0b8" }}>{label}</small></div>)}
                  </div>
                </div>
                <div style={{ background: "#17121f", border: "1px solid #3b2d4d", borderRadius: 12, padding: 18 }}>
                  <h3 style={{ marginTop: 0 }}>Task status</h3>
                  {[ ["Pending", dashboardData.task_status.pending], ["In progress", dashboardData.task_status.in_progress], ["Completed", dashboardData.task_status.completed] ].map(([label, value]) => {
                    const total = Math.max(dashboardData.overview.tasks, 1);
                    return <div key={label} style={{ margin: "12px 0" }}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}><span>{label}</span><strong>{value}</strong></div><div style={{ height: 9, background: "#30263b", borderRadius: 20, overflow: "hidden" }}><div style={{ height: "100%", width: `${(value / total) * 100}%`, background: "#8b5cf6", borderRadius: 20 }} /></div></div>;
                  })}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16, marginTop: 16 }}>
                <div style={{ background: "#17121f", border: "1px solid #3b2d4d", borderRadius: 12, padding: 18 }}>
                  <h3 style={{ marginTop: 0 }}>Goal status</h3>
                  {[ ["Active", dashboardData.goal_status.active], ["Completed", dashboardData.goal_status.completed], ["Paused", dashboardData.goal_status.paused] ].map(([label, value]) => <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid #30263b" }}><span>{label}</span><strong>{value}</strong></div>)}
                </div>
                <div style={{ background: "#17121f", border: "1px solid #3b2d4d", borderRadius: 12, padding: 18 }}>
                  <h3 style={{ marginTop: 0 }}>Monthly activity</h3>
                  {dashboardData.monthly_activity.length === 0 ? <p className="goals-empty compact">No activity recorded in the last six months.</p> : dashboardData.monthly_activity.map((item) => {
                    const max = Math.max(...dashboardData.monthly_activity.map((month) => month.activity_count), 1);
                    return <div key={item.month} style={{ margin: "10px 0" }}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}><span>{item.month}</span><strong>{item.activity_count}</strong></div><div style={{ height: 9, background: "#30263b", borderRadius: 20, overflow: "hidden" }}><div style={{ height: "100%", width: `${(item.activity_count / max) * 100}%`, background: "#8b5cf6", borderRadius: 20 }} /></div></div>;
                  })}
                </div>
              </div>
              <div style={{ marginTop: 18, background: "#17121f", border: "1px solid #3b2d4d", borderRadius: 12, padding: 18 }}>
                <h3 style={{ marginTop: 0 }}>Recent activity</h3>
                {dashboardData.recent_activity.length === 0 ? <p className="goals-empty compact">No recent activity yet. Start a conversation, create a goal or log a learning session.</p> : <div className="goal-task-list">{dashboardData.recent_activity.map((item, index) => <article className="goal-task-card" key={`${item.activity_type}-${item.item_id}-${index}`}><div className="task-main"><h4>{item.title}</h4><div className="task-meta"><span>{item.activity_type}</span><span>{String(item.activity_date).slice(0, 10)}</span></div></div></article>)}</div>}
              </div>
            </> : <p className="goals-empty">Dashboard data is not available yet.</p>}
          </section>
        ) : activeView === "learning" ? (
          <section className="goals-workspace">
            <div className="goals-heading-row">
              <div><h2>Learning & Achievements</h2><p>Record what you learn and celebrate your progress.</p></div>
            </div>
            {error && <div className="chat-error" role="alert">{error}</div>}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, margin: "18px 0" }}>
              {[ ["Sessions", learningSummary.session_count], ["Learning time", `${Math.floor(learningSummary.total_minutes / 60)}h ${learningSummary.total_minutes % 60}m`], ["Active days", learningSummary.active_days] ].map(([label, value]) => <div key={label} style={{ background: "#211a2c", border: "1px solid #3b2d4d", borderRadius: 12, padding: 16 }}><strong style={{ display: "block", fontSize: 24, color: "#c9a8ff" }}>{value}</strong><span style={{ color: "#aaa0b8", fontSize: 13 }}>{label}</span></div>)}
            </div>
            <form className="goal-form" onSubmit={saveLearningEntry}>
              <h3>{editingLearningId ? "Edit learning session" : "Log a learning session"}</h3>
              <input required maxLength="160" placeholder="What did you learn?" value={learningForm.topic} onChange={(e) => setLearningForm({ ...learningForm, topic: e.target.value })} />
              <div className="task-form-grid">
                <label>Category<input maxLength="60" value={learningForm.category} onChange={(e) => setLearningForm({ ...learningForm, category: e.target.value })} placeholder="Python, SQL, DSA..." /></label>
                <label>Date<input required type="date" value={learningForm.learning_date} onChange={(e) => setLearningForm({ ...learningForm, learning_date: e.target.value })} /></label>
                <label>Duration (minutes)<input type="number" min="0" max="1440" value={learningForm.duration_minutes} onChange={(e) => setLearningForm({ ...learningForm, duration_minutes: e.target.value })} /></label>
              </div>
              <textarea maxLength="2000" placeholder="Notes or key takeaways (optional)" value={learningForm.notes} onChange={(e) => setLearningForm({ ...learningForm, notes: e.target.value })} />
              <div className="goal-form-actions"><button type="submit" className="goal-primary-button" disabled={learningSaving}>{learningSaving ? "Saving..." : editingLearningId !== null ? "Update Learning Session" : "Save Learning Session"}</button>{editingLearningId && <button type="button" className="goal-secondary-button" onClick={cancelLearningEdit}>Cancel</button>}</div>
            </form>
            <div style={{ marginTop: 24 }}><h3>Achievements</h3><div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 12, marginTop: 12 }}>
              {achievements.map((item) => <div key={item.id} style={{ border: `1px solid ${item.unlocked ? "#7854b5" : "#3a3045"}`, background: item.unlocked ? "#281d38" : "#17121f", borderRadius: 12, padding: 14, opacity: item.unlocked ? 1 : 0.65 }}><div style={{ fontSize: 22 }}>{item.unlocked ? "🏆" : "🔒"}</div><strong>{item.title}</strong><p style={{ color: "#aaa0b8", fontSize: 13 }}>{item.description}</p><small>{learningSummary.session_count}/{item.target} sessions</small></div>)}
            </div></div>
            <div style={{ marginTop: 24 }}><h3>Learning history</h3>{learningLoading ? <p className="goals-empty">Loading learning history...</p> : learningEntries.length === 0 ? <p className="goals-empty">No learning sessions recorded yet.</p> : <div className="goal-task-list">{learningEntries.map((entry) => <article className="goal-task-card" key={entry.id}><div className="task-main"><h4>{entry.topic}</h4><p>{entry.notes || "No notes added."}</p><div className="task-meta"><span>{entry.category}</span><span>{entry.learning_date}</span><span>{entry.duration_minutes} min</span></div></div><div className="task-controls"><button type="button" className="goal-secondary-button" onClick={() => startEditLearningEntry(entry)} disabled={learningSaving}>Edit</button><button type="button" className="goal-danger-button" onClick={() => deleteLearningEntry(entry)} disabled={learningSaving}>Delete</button></div></article>)}</div>}</div>
          </section>
        ) : (
          <section className="goals-workspace">
            <div className="goals-heading-row">
              <div><h2>Your Goals</h2><p>Keep your plans clear and your progress visible.</p></div>
              <button className="goal-primary-button" onClick={() => setGoalFormOpen((open) => !open)}>＋ New Goal</button>
            </div>

            {error && <div className="chat-error" role="alert">{error}</div>}

            {goalFormOpen && (
              <form className="goal-form" onSubmit={createGoal}>
                <h3>Create a goal</h3>
                <input required maxLength="120" placeholder="Goal title" value={goalForm.title} onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })} />
                <textarea maxLength="2000" placeholder="Description" value={goalForm.description} onChange={(e) => setGoalForm({ ...goalForm, description: e.target.value })} />
                <label>Target date<input type="date" value={goalForm.target_date} onChange={(e) => setGoalForm({ ...goalForm, target_date: e.target.value })} /></label>
                <div className="goal-form-actions"><button type="button" className="goal-secondary-button" onClick={() => setGoalFormOpen(false)}>Cancel</button><button type="submit" className="goal-primary-button">Save Goal</button></div>
              </form>
            )}

            {goalsLoading ? <p className="goals-empty">Loading goals...</p> : goals.length === 0 ? (
              <div className="goals-empty"><h3>No goals yet</h3><p>Create your first goal to start tracking your progress.</p></div>
            ) : (
              <div className="goals-layout">
                <div className="goal-list">
                  {goals.map((goal) => (
                    <button key={goal.id} className={`goal-list-card ${selectedGoalId === goal.id ? "selected" : ""}`} onClick={() => { setSelectedGoalId(goal.id); loadGoalTasks(goal.id); }}>
                      <span className="goal-card-title">{goal.title}</span>
                      <span className="goal-card-meta">{goal.completed_task_count || 0} / {goal.task_count || 0} tasks complete</span>
                      <span className="goal-progress-track"><span style={{ width: `${goal.progress || 0}%` }} /></span>
                      <span className="goal-card-percent">{goal.progress || 0}% complete</span>
                    </button>
                  ))}
                </div>

                <div className="goal-detail-panel">
                  {goals.find((goal) => goal.id === selectedGoalId) ? (() => {
                    const goal = goals.find((item) => item.id === selectedGoalId);
                    return <>
                      <div className="goal-detail-heading"><div><span className="goal-status-pill">{goal.status || "active"}</span><h2>{goal.title}</h2><p>{goal.description || "No description added."}</p>{goal.target_date && <small>Target: {goal.target_date}</small>}</div><div className="goal-action-buttons"><button className="goal-secondary-button" onClick={() => editGoal(goal)}>Edit</button><button className="goal-danger-button" onClick={() => deleteGoal(goal)}>Delete</button></div></div>
                      <div className="goal-progress-summary"><div><strong>{goal.progress || 0}%</strong><span>Overall progress</span></div><div><strong>{goal.completed_task_count || 0}/{goal.task_count || 0}</strong><span>Tasks completed</span></div></div>
                      <div className="goal-tasks-heading"><h3>Tasks</h3><button className="goal-primary-button" onClick={() => setTaskFormOpen((open) => !open)}>＋ Add Task</button></div>
                      {taskFormOpen && (
                        <form className="goal-form task-form" onSubmit={createTask}>
                          <input required maxLength="160" placeholder="Task title" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} />
                          <textarea maxLength="2000" placeholder="Task description" value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} />
                          <div className="task-form-grid"><label>Priority<select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><label>Due date<input type="date" value={taskForm.due_date} onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })} /></label></div>
                          <div className="goal-form-actions"><button type="button" className="goal-secondary-button" onClick={() => setTaskFormOpen(false)}>Cancel</button><button type="submit" className="goal-primary-button">Save Task</button></div>
                        </form>
                      )}
                      {tasks.length === 0 ? <p className="goals-empty compact">No tasks linked to this goal yet.</p> : <div className="goal-task-list">{tasks.map((task) => <article className="goal-task-card" key={task.id}><div className="task-main"><h4>{task.title}</h4><p>{task.description || "No description"}</p><div className="task-meta"><span className={`priority-${task.priority}`}>{task.priority} priority</span>{task.due_date && <span>Due {task.due_date}</span>}</div></div><div className="task-controls"><select aria-label={`Status for ${task.title}`} value={task.status} onChange={(e) => changeTaskStatus(task, e.target.value)}><option value="pending">Pending</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select><button className="goal-secondary-button" onClick={() => editTask(task)}>Edit</button><button className="goal-danger-button" onClick={() => deleteTask(task)}>Delete</button></div></article>)}</div>}
                    </>;
                  })() : <div className="goals-empty"><p>Select a goal to see its tasks.</p></div>}
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default Companion;
