import Chat from "../../components/chat/Chat";
import List from "../../components/list/List";
import "./profilePage.scss";
import apiRequest from "../../lib/apiRequest";
import { Await, Link, useLoaderData, useNavigate } from "react-router-dom";
import { Suspense, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { ModalContext } from "../../context/ModalContext"; // Import ModalContext

function ProfilePage() {
  const data = useLoaderData();
  const { updateUser, currentUser } = useContext(AuthContext);
  const { showConfirmation } = useContext(ModalContext); // Use ModalContext
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await apiRequest.post("/auth/logout");
      updateUser(null);
      navigate("/");
    } catch (err) {
      console.log(err);
    }
  };

  const handleDelete = () => {
    showConfirmation({
      title: "Delete Account",
      message:
        "Are you sure you want to delete your account? This action cannot be undone.",
      confirmText: "Delete",
      onConfirm: async () => {
        try {
          await apiRequest.delete(`/users/${currentUser.id}`);
          updateUser(null);
          navigate("/");
        } catch (err) {
          console.log(err);
          // Optionally show an error alert here
        }
      },
    });
  };

  return (
    <div className="profilePage">
      <div className="details">
        <div className="wrapper">
          {/* User Info Card */}
          <div className="user-info-card">
            <div className="user-avatar">
              <img
                src={currentUser.avatar || "/noavatar.jpg"}
                alt="User Avatar"
              />
            </div>
            <div className="user-details">
              <h2>{currentUser.username}</h2>
              <p className="full-name">
                {currentUser.firstname} {currentUser.middlename}{" "}
                {currentUser.lastname}
              </p>
              <p className="email">{currentUser.email}</p>
              <div className="actions">
                <Link to="/profile/update">
                  <button className="update-btn">Update Profile</button>
                </Link>
                <button onClick={handleDelete} className="delete-account-btn">
                  Delete Account
                </button>
                <button onClick={handleLogout} className="logout-btn">
                  Logout
                </button>
              </div>
            </div>
          </div>

          {/* User's Created Posts */}
          <div className="list-container">
            <div className="title">
              <h1>My Trips & Posts</h1>
              <Link to="/add">
                <button>Create New Post</button>
              </Link>
            </div>
            <Suspense fallback={<p>Loading your trips...</p>}>
              <Await
                resolve={data.postResponse}
                errorElement={<p>Error loading posts!</p>}
              >
                {(postResponse) =>
                  postResponse.data.userPosts.length > 0 ? (
                    <List posts={postResponse.data.userPosts} />
                  ) : (
                    <p>You haven't posted any trips yet.</p>
                  )
                }
              </Await>
            </Suspense>
          </div>

          {/* User's Saved Posts */}
          <div className="list-container">
            <div className="title">
              <h1>Saved Trips & Posts</h1>
            </div>
            <Suspense fallback={<p>Loading your saved trips...</p>}>
              <Await
                resolve={data.postResponse}
                errorElement={<p>Error loading saved posts!</p>}
              >
                {(postResponse) =>
                  postResponse.data.savedPosts.length > 0 ? (
                    <List posts={postResponse.data.savedPosts} />
                  ) : (
                    <p>You haven't saved any trips yet.</p>
                  )
                }
              </Await>
            </Suspense>
          </div>
        </div>
      </div>
      <div className="chatContainer">
        <div className="wrapper">
          <Suspense fallback={<p>Loading chats...</p>}>
            <Await
              resolve={data.chatResponse}
              errorElement={<p>Error loading chats!</p>}
            >
              {(chatResponse) => <Chat chats={chatResponse.data} />}
            </Await>
          </Suspense>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
