import "./singlePage.scss";
import Slider from "../../components/slider/Slider";
import Map from "../../components/map/Map";
import { useNavigate, useLoaderData, Link } from "react-router-dom";
import DOMPurify from "dompurify";
import { useContext, useState, useEffect } from "react";
import { AuthContext } from "../../context/AuthContext";
import apiRequest from "../../lib/apiRequest";
import Comment from "../../components/comment/Comment";
import StarRating from "../../components/starRating/StarRating";
import { ModalContext } from "../../context/ModalContext"; // Import ModalContext

function SinglePage() {
  const post = useLoaderData();
  const [saved, setSaved] = useState(post.isSaved);
  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [likeCount, setLikeCount] = useState(post.likeCount);

  const [averageRating, setAverageRating] = useState(post.averageRating);
  const [ratingCount, setRatingCount] = useState(post.ratingCount);
  const [userRating, setUserRating] = useState(post.userRating);

  const [comments, setComments] = useState([]);
  const [totalComments, setTotalComments] = useState(post.commentCount);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [newCommentText, setNewCommentText] = useState("");

  const { currentUser } = useContext(AuthContext);
  const { showConfirmation, showAlert } = useContext(ModalContext); // Use ModalContext
  const navigate = useNavigate();

  const fetchComments = async (offset = 0, limit = 3) => {
    if (isLoadingComments) return;
    setIsLoadingComments(true);
    try {
      const res = await apiRequest.get(
        `/comments/${post.id}?offset=${offset}&limit=${limit}`
      );
      setComments((prev) =>
        offset === 0 ? res.data.comments : [...prev, ...res.data.comments]
      );
      setTotalComments(res.data.total);
    } catch (err) {
      console.log(err);
    } finally {
      setIsLoadingComments(false);
    }
  };

  useEffect(() => {
    if (post.id) {
      fetchComments();
    }
  }, [post.id]);

  const handleRatingSubmit = async (ratingValue) => {
    if (!currentUser) {
      navigate("/login");
      return;
    }

    const originalUserRating = userRating;
    setUserRating(ratingValue); // Optimistic update

    try {
      const res = await apiRequest.post("/posts/rate", {
        postId: post.id,
        value: ratingValue,
      });
      setAverageRating(res.data.averageRating);
      setRatingCount(res.data.ratingCount);
    } catch (err) {
      console.log(err);
      setUserRating(originalUserRating); // Revert on failure
    }
  };

  const handleSave = async () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    setSaved((p) => !p);
    try {
      await apiRequest.post("/users/save", { postId: post.id });
    } catch (err) {
      console.log(err);
      setSaved((p) => !p);
    }
  };
  const handleLike = async () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    const newIsLiked = !isLiked;
    setIsLiked(newIsLiked);
    setLikeCount((p) => (newIsLiked ? p + 1 : p - 1));
    try {
      await apiRequest.post("/posts/like", { postId: post.id });
    } catch (err) {
      console.log(err);
      setIsLiked(!newIsLiked);
      setLikeCount((p) => (!newIsLiked ? p + 1 : p - 1));
    }
  };
  const handleChat = async () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    try {
      await apiRequest.post("/chats", { receiverId: post.userId });
      navigate("/profile");
    } catch (err) {
      console.log(err);
    }
  };
  const handleDelete = async () => {
    if (!currentUser || currentUser.id !== post.userId) return;
    showConfirmation({
      title: "Delete Post",
      message: "Are you sure you want to delete this post?",
      confirmText: "Delete",
      onConfirm: async () => {
        try {
          await apiRequest.delete(`/posts/${post.id}`);
          navigate("/profile");
        } catch (err) {
          console.log(err);
        }
      },
    });
  };
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    try {
      const res = await apiRequest.post(`/comments/${post.id}`, {
        text: newCommentText,
      });
      setComments((p) => [res.data, ...p]);
      setNewCommentText("");
      setTotalComments((p) => p + 1);
    } catch (err) {
      console.log(err);
    }
  };
  const handleCommentDelete = (commentId) => {
    showConfirmation({
      title: "Delete Comment",
      message: "Are you sure you want to delete this comment?",
      confirmText: "Delete",
      onConfirm: async () => {
        try {
          await apiRequest.delete(`/comments/${commentId}`);
          setComments((p) => p.filter((c) => c.id !== commentId));
          setTotalComments((p) => p - 1);
        } catch (err) {
          console.log(err);
          showAlert({ title: "Error", message: "Failed to delete comment." });
        }
      },
    });
  };

  const handleLoadMore = () => {
    fetchComments(comments.length, 10);
  };

  const userFullName = [
    post.user.firstname,
    post.user.middlename,
    post.user.lastname,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="singlePage">
      <div className="details">
        <div className="wrapper">
          <Slider images={post.images} />
          <div className="info">
            <div className="top">
              <div className="post">
                <h1>{post.title}</h1>
                <div className="location">
                  <img src="/pin.png" alt="" />
                  <span>{post.location}</span>
                </div>
                <div className="rating-display-header">
                  <StarRating rating={averageRating} readOnly={true} />
                  <span>
                    {averageRating.toFixed(1)} ({ratingCount} reviews)
                  </span>
                </div>
                <div className="category">{post.category}</div>
              </div>
              <div className="user">
                <img src={post.user.avatar || "/noavatar.jpg"} alt="" />
                <span>{userFullName}</span>
              </div>
            </div>
            <div
              className="bottom"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(post.description),
              }}
            ></div>
          </div>
          <div id="comments" className="comment-section">
            <h2>Comments ({totalComments})</h2>
            {currentUser && (
              <form className="comment-form" onSubmit={handleCommentSubmit}>
                <img
                  src={currentUser.avatar || "/noavatar.jpg"}
                  alt="Your avatar"
                />
                <textarea
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder="Add a comment..."
                />
                <button type="submit">Post</button>
              </form>
            )}
            <div className="comment-list">
              {comments.map((comment) => (
                <Comment
                  key={comment.id}
                  comment={comment}
                  onCommentDelete={handleCommentDelete}
                />
              ))}
            </div>
            {isLoadingComments && (
              <p className="loading-text">Loading comments...</p>
            )}
            {comments.length < totalComments && !isLoadingComments && (
              <button className="load-more-btn" onClick={handleLoadMore}>
                Load More Comments
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="side-features">
        <div className="wrapper">
          <div className="feature-card rating-card">
            <p className="title">
              {currentUser ? "Rate this post" : "Post Rating"}
            </p>
            <div className="rating-interaction">
              <StarRating
                rating={userRating || 0}
                onRating={handleRatingSubmit}
                readOnly={!currentUser}
              />
              <span className="avg-rating-text">
                <strong>{averageRating.toFixed(1)}</strong> avg. ({ratingCount})
              </span>
            </div>
          </div>
          <div className="feature-card">
            <p className="title">Location</p>
            <div className="mapContainer">
              <Map items={[post]} />
            </div>
          </div>
          <div className="feature-card buttons">
            <button
              onClick={handleLike}
              className={`likeButton ${isLiked ? "liked" : ""}`}
            >
              <img src="/like.png" alt="" />
              <span>
                {likeCount} {likeCount === 1 ? "Like" : "Likes"}
              </span>
            </button>
            {currentUser?.id !== post.userId ? (
              <>
                <button onClick={handleChat}>
                  <img src="/chat.png" alt="" style={{ width: "30px" }} />
                  Send a Message
                </button>
                <button onClick={handleSave} className={saved ? "saved" : ""}>
                  <img src="/save.png" alt="" />
                  {saved ? "Trip Saved" : "Save this Trip"}
                </button>
              </>
            ) : (
              <>
                <Link
                  to={`/post/postupdate/${post.id}`}
                  className="updateButton"
                >
                  <img src="/Edit.png" alt="" />
                  Edit Post
                </Link>
                <button onClick={handleDelete} className="deleteButton">
                  <img src="/delete.png" alt="" />
                  Delete Post
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SinglePage;
