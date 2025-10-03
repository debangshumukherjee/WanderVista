import { Link, useNavigate } from "react-router-dom";
import "./card.scss";
import { useContext, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import apiRequest from "../../lib/apiRequest";

function Card({ item: post }) {
  const { currentUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [saved, setSaved] = useState(post.isSaved);

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser) {
      navigate("/login");
      return;
    }

    const originalIsLiked = isLiked;
    const originalLikeCount = likeCount;
    const newIsLiked = !isLiked;
    const newLikeCount = newIsLiked ? likeCount + 1 : likeCount - 1;
    setIsLiked(newIsLiked);
    setLikeCount(newLikeCount);

    try {
      await apiRequest.post("/posts/like", { postId: post.id });
    } catch (err) {
      console.log(err);
      setIsLiked(originalIsLiked);
      setLikeCount(originalLikeCount);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser) {
      navigate("/login");
      return;
    }
    const originalSaved = saved;
    setSaved(!originalSaved);
    try {
      await apiRequest.post("/users/save", { postId: post.id });
    } catch (err) {
      console.log(err);
      setSaved(originalSaved);
    }
  };

  return (
    <div className="card">
      <Link to={`/${post.id}`} className="imageContainer">
        <img src={post.images[0] || "/no-image.jpg"} alt={post.title} />
        <div className="categoryTag">{post.category}</div>
      </Link>
      <div className="textContainer">
        <div className="title-and-rating">
          <h2 className="title">
            <Link to={`/${post.id}`}>{post.title}</Link>
          </h2>
          <div className="star-rating-display">
            <span className="star">&#9733;</span>
            <span className="rating-value">
              {post.averageRating?.toFixed(1) || "0.0"}
            </span>
            <span className="rating-count">({post.ratingCount})</span>
          </div>
        </div>
        <p className="location">
          <img src="/pin.png" alt="location pin" />
          <span>{post.location}</span>
        </p>
        <div className="bottom">
          <div className="user">
            <img
              src={post.user.avatar || "/noavatar.jpg"}
              alt={`${post.user.username}'s avatar`}
            />
            {/* --- FIX IS HERE: Display full name --- */}
            <span>{`${post.user.firstname} ${post.user.lastname}`}</span>
          </div>
          <div className="icons">
            <div
              className={`icon like-icon ${isLiked ? "liked" : ""}`}
              onClick={handleLike}
            >
              <img src="/like.png" alt="Like" />
              <span>{likeCount}</span>
            </div>
            {currentUser?.id !== post.userId && (
              <div
                className={`icon save-icon ${saved ? "saved" : ""}`}
                onClick={handleSave}
              >
                <img src="/save.png" alt="Save" />
              </div>
            )}
            <Link to={`/${post.id}#comments`} className="icon">
              <img src="/comment.png" alt="Comment" />
              <span>{post.commentCount}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Card;
