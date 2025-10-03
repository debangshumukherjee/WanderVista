import { useState } from "react";
import "./newPostPage.scss";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import apiRequest from "../../lib/apiRequest";
import UploadWidget from "../../components/uploadWidget/UploadWidget";
import { useNavigate } from "react-router-dom";

function NewPostPage() {
  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = new FormData(e.target);
    const inputs = Object.fromEntries(formData);

    try {
      const res = await apiRequest.post("/posts", {
        title: inputs.title,
        description: description,
        location: inputs.location,
        category: inputs.category,
        latitude: inputs.latitude,
        longitude: inputs.longitude,
        images: images,
      });
      navigate("/" + res.data.id);
    } catch (err) {
      console.log(err);
      setError(err.response?.data?.message || "Failed to create post.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="newPostPage">
      <div className="formContainer">
        <form onSubmit={handleSubmit}>
          <h1>Create a New Travel Post</h1>
          <div className="item">
            <label htmlFor="title">Post Title *</label>
            <input
              id="title"
              name="title"
              type="text"
              required
              placeholder="e.g., A wonderful trip to the mountains"
            />
          </div>
          <div className="item">
            <label htmlFor="location">Location *</label>
            <input
              id="location"
              name="location"
              type="text"
              required
              placeholder="e.g., Manali, Himachal Pradesh"
            />
          </div>
          <div className="item full-width description">
            <label htmlFor="description">Description *</label>
            <ReactQuill
              theme="snow"
              onChange={setDescription}
              value={description}
            />
          </div>
          <div className="item">
            <label htmlFor="category">Category *</label>
            <select name="category" required>
              <option value="any">Any</option>
              <option value="sea">Sea</option>
              <option value="mountain">Mountain</option>
              <option value="desert">Desert</option>
              <option value="forest">Forest</option>
              <option value="city">City</option>
              <option value="village">Village</option>
            </select>
          </div>
          <div className="item">
            <label htmlFor="latitude">Latitude *</label>
            <input
              id="latitude"
              name="latitude"
              type="number"
              step="any"
              required
              placeholder="e.g., 32.2396"
            />
          </div>
          <div className="item">
            <label htmlFor="longitude">Longitude *</label>
            <input
              id="longitude"
              name="longitude"
              type="number"
              step="any"
              required
              placeholder="e.g., 77.1887"
            />
          </div>
          <div className="full-width">
            <button className="sendButton" disabled={isLoading}>
              {isLoading ? "Creating Post..." : "Create Post"}
            </button>
            {error && <span className="error-message">{error}</span>}
          </div>
        </form>
      </div>
      <div className="sideContainer">
        <div className="image-header">
          <h2>Upload Images</h2>
          <p>Add up to 4 photos</p>
        </div>
        <div className="images-preview">
          {images.map((image, index) => (
            <div key={index} className="image-wrapper">
              <img src={image} alt={`Uploaded ${index + 1}`} />
              <button
                type="button"
                className="delete-button"
                onClick={() =>
                  setImages((prev) => prev.filter((_, i) => i !== index))
                }
              >
                &times;
              </button>
            </div>
          ))}
        </div>
        <UploadWidget
          uwConfig={{
            multiple: true,
            cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
            uploadPreset: "wandervista",
            folder: "photos",
            maxImageFileSize: 10000000,
            // maxFiles: 4,
          }}
          setState={setImages}
        />
      </div>
    </div>
  );
}

export default NewPostPage;
