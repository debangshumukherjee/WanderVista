import { useContext, useState } from "react";
import "./profileUpdatePage.scss";
import { AuthContext } from "../../context/AuthContext";
import apiRequest from "../../lib/apiRequest";
import { useNavigate } from "react-router-dom";
import UploadWidget from "../../components/uploadWidget/UploadWidget";

function ProfileUpdatePage() {
  const { currentUser, updateUser } = useContext(AuthContext);
  const [error, setError] = useState("");
  const [avatar, setAvatar] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    const formData = new FormData(e.target);

    const { firstname, middlename, lastname, username, email, password } =
      Object.fromEntries(formData);
    const newAvatar = avatar[0];

    // --- 1. CHECK IF THE EMAIL HAS BEEN CHANGED ---
    if (email !== currentUser.email) {
      // --- 2. IF EMAIL CHANGED, START OTP FLOW ---
      try {
        await apiRequest.post("/users/send-update-otp", {
          firstname,
          middlename,
          lastname,
          username,
          email,
          password,
          avatar: newAvatar,
        });
        // --- 3. REDIRECT TO VERIFICATION PAGE ---
        navigate("/verify-email", { state: { email: email, isUpdate: true } });
      } catch (err) {
        console.log(err);
        setError(
          err.response?.data?.message || "Failed to send verification email."
        );
        setIsLoading(false);
      }
    } else {
      // --- 4. IF EMAIL IS THE SAME, UPDATE NORMALLY ---
      try {
        const res = await apiRequest.put(`/users/${currentUser.id}`, {
          firstname,
          middlename,
          lastname,
          username,
          // Do not send email if it hasn't changed
          password: password || null, // Send null if password is empty
          avatar: newAvatar,
        });
        updateUser(res.data);
        navigate("/profile");
      } catch (err) {
        console.log(err);
        setError(err.response?.data?.message || "Update failed.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="profileUpdatePage">
      <div className="formContainer">
        <form onSubmit={handleSubmit}>
          <h1>Update Profile</h1>
          <div className="item">
            <label htmlFor="firstname">First Name</label>
            <input
              id="firstname"
              name="firstname"
              type="text"
              defaultValue={currentUser.firstname}
            />
          </div>
          <div className="item">
            <label htmlFor="middlename">Middle Name</label>
            <input
              id="middlename"
              name="middlename"
              type="text"
              defaultValue={currentUser.middlename}
            />
          </div>
          <div className="item">
            <label htmlFor="lastname">Last Name</label>
            <input
              id="lastname"
              name="lastname"
              type="text"
              defaultValue={currentUser.lastname}
            />
          </div>
          <div className="item">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              defaultValue={currentUser.username}
            />
          </div>
          <div className="item">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              defaultValue={currentUser.email}
            />
          </div>
          <div className="item">
            <label htmlFor="password">
              New Password (leave blank to keep current password)
            </label>
            <input id="password" name="password" type="password" />
          </div>
          <button disabled={isLoading}>
            {isLoading ? "Saving..." : "Update Profile"}
          </button>
          {error && <span className="error-message">{error}</span>}
        </form>
      </div>
      <div className="sideContainer">
        <img
          src={avatar[0] || currentUser.avatar || "/noavatar.jpg"}
          alt=""
          className="avatar"
        />
        <UploadWidget
          uwConfig={{
            cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
            uploadPreset: "wandervista",
            multiple: false,
            maxImageFileSize: 2000000,
            folder: "avatars",
          }}
          setState={setAvatar}
        />
      </div>
    </div>
  );
}

export default ProfileUpdatePage;
