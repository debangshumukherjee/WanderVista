import { useContext, useEffect, useRef, useState } from "react";
import "./chat.scss";
import { AuthContext } from "../../context/AuthContext";
import apiRequest from "../../lib/apiRequest";
import { SocketContext } from "../../context/SocketContext";
import { useNotificationStore } from "../../lib/notificationStore";
import { ModalContext } from "../../context/ModalContext";

function Chat({ chats: initialChats }) {
  const [chats, setChats] = useState(initialChats);
  const [currentChat, setCurrentChat] = useState(null);
  const { currentUser } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const { showConfirmation, showAlert } = useContext(ModalContext);
  const messagesContainerRef = useRef();
  const formRef = useRef();
  const textAreaRef = useRef(null); // Ref for the textarea

  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [selectedMessages, setSelectedMessages] = useState(new Set());
  const [isSending, setIsSending] = useState(false);

  const increase = useNotificationStore((state) => state.increase);
  const decrease = useNotificationStore((state) => state.decrease);

  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop =
        messagesContainerRef.current.scrollHeight;
    }
  }, [currentChat?.messages]);

  const handleOpenChat = async (id, receiver) => {
    try {
      setIsDeleteMode(false);
      setSelectedMessages(new Set());

      const chat = chats.find((c) => c.id === id);

      if (chat && !chat.seenBy.includes(currentUser.id)) {
        decrease();
      }

      const res = await apiRequest(`/chats/${id}`);

      setChats((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, seenBy: [...c.seenBy, currentUser.id] } : c
        )
      );
      setCurrentChat({ ...res.data, receiver });
    } catch (err) {
      console.log(err);
    }
  };

  const handleSubmit = async (e, failedMessage = null) => {
    if (e) e.preventDefault();

    const text = failedMessage?.text || new FormData(e.target).get("text");
    if (!text || !currentChat) return;

    setIsSending(true);

    const tempId = failedMessage?.id || "temp_" + Date.now();
    const optimisticMessage = {
      id: tempId,
      text: text,
      userId: currentUser.id,
      createdAt: new Date().toISOString(),
      status: "sending",
    };

    if (failedMessage) {
      setCurrentChat((prev) => ({
        ...prev,
        messages: prev.messages.map((msg) =>
          msg.id === tempId ? optimisticMessage : msg
        ),
      }));
    } else {
      setCurrentChat((prev) => ({
        ...prev,
        messages: [...prev.messages, optimisticMessage],
      }));
    }

    try {
      const res = await apiRequest.post(`/messages/${currentChat.id}`, {
        text,
      });
      const finalMessage = { ...res.data, status: "sent" };

      setCurrentChat((prev) => ({
        ...prev,
        messages: prev.messages.map((msg) =>
          msg.id === tempId ? finalMessage : msg
        ),
      }));

      setChats((prevChats) =>
        prevChats.map((chat) =>
          chat.id === currentChat.id
            ? {
                ...chat,
                lastMessage: finalMessage.text,
                seenBy: [currentUser.id],
              }
            : chat
        )
      );

      socket.emit("sendMessage", {
        receiverId: currentChat.receiver.id,
        data: finalMessage,
      });
    } catch (err) {
      console.log(err);
      setCurrentChat((prev) => ({
        ...prev,
        messages: prev.messages.map((msg) =>
          msg.id === tempId ? { ...optimisticMessage, status: "failed" } : msg
        ),
      }));
    } finally {
      setIsSending(false);

      // This ensures it runs after all async operations and state updates are complete.
      if (e && !failedMessage) {
        e.target.reset();
        setTimeout(() => {
          textAreaRef.current?.focus();
        }, 0);
      }
    }
  };

  const toggleDeleteMode = () => {
    setIsDeleteMode((prev) => !prev);
    setSelectedMessages(new Set());
  };

  const handleSelectMessage = (messageId) => {
    setSelectedMessages((prevSelected) => {
      const newSelected = new Set(prevSelected);
      if (newSelected.has(messageId)) {
        newSelected.delete(messageId);
      } else {
        newSelected.add(messageId);
      }
      return newSelected;
    });
  };

  const handleDeleteSelected = async () => {
    if (selectedMessages.size === 0) return;

    showConfirmation({
      title: "Delete Messages",
      message: `Are you sure you want to delete ${selectedMessages.size} message(s)?`,
      confirmText: "Delete",
      onConfirm: async () => {
        const messageIdsToDelete = Array.from(selectedMessages);
        const originalMessages = [...currentChat.messages];
        const remainingMessages = originalMessages.filter(
          (msg) => !messageIdsToDelete.includes(msg.id)
        );

        setCurrentChat((prev) => ({
          ...prev,
          messages: remainingMessages,
        }));

        try {
          const res = await apiRequest.post("/messages/delete-many", {
            messageIds: messageIdsToDelete,
          });

          const newLastMessage = res.data.newLastMessage;
          setChats((prevChats) =>
            prevChats.map((chat) =>
              chat.id === currentChat.id
                ? { ...chat, lastMessage: newLastMessage }
                : chat
            )
          );

          socket.emit("deleteManyMessages", {
            receiverId: currentChat.receiver.id,
            messageIds: messageIdsToDelete,
            chatId: currentChat.id,
            newLastMessage: newLastMessage,
          });

          setIsDeleteMode(false);
          setSelectedMessages(new Set());
        } catch (err) {
          console.error("Failed to delete messages:", err);
          setCurrentChat((prev) => ({ ...prev, messages: originalMessages }));
          showAlert({
            title: "Error",
            message: "Could not delete messages. Please try again.",
          });
        }
      },
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && e.ctrlKey) {
      e.preventDefault();
      formRef.current.requestSubmit();
    }
  };

  const formatTimestamp = (isoString) => {
    const date = new Date(isoString);
    const options = {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    };
    return new Intl.DateTimeFormat("en-IN", options)
      .format(date)
      .replace(",", "");
  };

  useEffect(() => {
    if (!socket) return;
    const handleGetMessage = (data) => {
      // If the message is for the currently open chat, update it
      if (currentChat?.id === data.chatId) {
        setCurrentChat((prev) => ({
          ...prev,
          messages: [...prev.messages, data],
        }));
        // Mark as read immediately
        apiRequest
          .put(`/chats/read/${currentChat.id}`)
          .catch((err) => console.log(err));
      } else {
        const targetChat = chats.find((c) => c.id === data.chatId);
        if (targetChat && targetChat.seenBy.includes(currentUser.id)) {
          increase();
        }
      }

      // Always update the chat list with the new last message
      setChats((prevChats) =>
        prevChats.map((c) =>
          c.id === data.chatId
            ? { ...c, lastMessage: data.text, seenBy: [] }
            : c
        )
      );
    };

    const handleMessagesDeleted = ({ messageIds, chatId, newLastMessage }) => {
      setChats((prevChats) =>
        prevChats.map((chat) =>
          chat.id === chatId ? { ...chat, lastMessage: newLastMessage } : chat
        )
      );

      if (currentChat?.id === chatId) {
        setCurrentChat((prev) => ({
          ...prev,
          messages: prev.messages.filter((msg) => !messageIds.includes(msg.id)),
        }));
      }
    };

    socket.on("getMessage", handleGetMessage);
    socket.on("messagesDeleted", handleMessagesDeleted);

    return () => {
      socket.off("getMessage", handleGetMessage);
      socket.off("messagesDeleted", handleMessagesDeleted);
    };
  }, [socket, currentChat, chats, currentUser.id, increase]);
  return (
    <div className={`chat ${currentChat ? "chat-open" : ""}`}>
      <div className="chat-list">
        <h1>Messages</h1>
        {chats?.length > 0 ? (
          chats.map((c) => (
            <div
              className="chat-list__item"
              key={c.id}
              style={{
                backgroundColor:
                  c.seenBy.includes(currentUser.id) || currentChat?.id === c.id
                    ? "white"
                    : "#fff3d9",
              }}
              onClick={() => handleOpenChat(c.id, c.receiver)}
            >
              <img src={c.receiver?.avatar || "/noavatar.jpg"} alt="" />
              <div className="texts">
                <span>
                  {`${c.receiver?.firstname} ${
                    c.receiver?.lastname || ""
                  }`.trim() || "User"}
                </span>
                <p>
                  {c.lastMessage && c.lastMessage.length > 30
                    ? `${c.lastMessage.substring(0, 30)}...`
                    : c.lastMessage}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="no-chats">Your inbox is empty.</p>
        )}
      </div>
      {currentChat && (
        <div className="chatbox">
          <div className="chatbox__header">
            <div className="user">
              <img
                src={currentChat.receiver?.avatar || "/noavatar.jpg"}
                alt=""
              />
              {`${currentChat.receiver?.firstname} ${
                currentChat.receiver?.lastname || ""
              }`.trim() || "User"}
            </div>
            <div className="header-actions">
              <button
                onClick={toggleDeleteMode}
                className="delete-mode-btn"
                title="Delete Messages"
              >
                <img src="/delete.png" alt="Delete" />
              </button>
              <span
                className="close"
                onClick={() => {
                  setCurrentChat(null);
                  setIsDeleteMode(false);
                }}
              >
                X
              </span>
            </div>
          </div>
          <div
            ref={messagesContainerRef}
            className={`chatbox__messages ${isDeleteMode ? "delete-mode" : ""}`}
          >
            {currentChat.messages.map((message) => (
              <div
                className={`message-item ${
                  message.userId === currentUser.id ? "own" : "other"
                } ${message.status || "sent"}`}
                key={message.id}
              >
                {isDeleteMode && message.userId === currentUser.id && (
                  <input
                    type="checkbox"
                    className="message-checkbox"
                    checked={selectedMessages.has(message.id)}
                    onChange={() => handleSelectMessage(message.id)}
                  />
                )}
                <div className="message-wrapper">
                  <div className="message-content">
                    <p>{message.text}</p>
                    {message.status === "failed" && (
                      <div
                        className="retry-indicator"
                        onClick={() => handleSubmit(null, message)}
                        title="Retry sending"
                      >
                        !
                      </div>
                    )}
                  </div>
                  <span>{formatTimestamp(message.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
          {isDeleteMode ? (
            <div className="delete-actions">
              <button
                onClick={handleDeleteSelected}
                disabled={selectedMessages.size === 0}
              >
                Delete Selected ({selectedMessages.size})
              </button>
              <button onClick={toggleDeleteMode}>Cancel</button>
            </div>
          ) : (
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className={`chatbox__form ${isSending ? "disabled" : ""}`}
            >
              <textarea
                ref={textAreaRef}
                name="text"
                placeholder="Write a message... (Ctrl+Enter to send)"
                onKeyDown={handleKeyDown}
                disabled={isSending}
              ></textarea>
              <button type="submit" disabled={isSending}>
                {isSending ? "..." : "Send"}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

export default Chat;
