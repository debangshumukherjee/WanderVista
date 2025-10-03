import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import apiRequest from "../../lib/apiRequest";
import "./comment.scss";

function Comment({ comment, onCommentDelete }) {
  const { currentUser } = useContext(AuthContext);

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      try {
        await apiRequest.delete(`/comments/${comment.id}`);
        onCommentDelete(comment.id);
      } catch (err) {
        console.log(err);
        alert("Failed to delete comment.");
      }
    }
  };

  const formatTimestamp = (isoString) => {
    const date = new Date(isoString);
    return date
      .toLocaleString("en-IN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
      .replace(",", "");
  };

  return (
    <div className="comment-item">
      <img src={comment.user.avatar || "/noavatar.jpg"} alt="User avatar" />
      <div className="comment-content">
        <div className="comment-header">
          <span className="username">{`${comment.user.firstname} ${comment.user.lastname}`}</span>
          <span className="timestamp">
            {formatTimestamp(comment.createdAt)}
          </span>
        </div>
        <p className="comment-text">{comment.text}</p>
      </div>
      {currentUser?.id === comment.user.id && (
        <button className="delete-btn" onClick={handleDelete}>
          &times;
        </button>
      )}
    </div>
  );
}

export default Comment;
