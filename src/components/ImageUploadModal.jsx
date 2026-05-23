import { useState, useRef, useEffect } from "react";

export default function ImageUploadModal({ isOpen, onClose, onAdd }) {
  const [uploadType, setUploadType] = useState("url");
  const [imageUrl, setImageUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      setImageUrl("");
      setUploadType("url");
    }
  }, [isOpen]);

  if (!isOpen && !isClosing) return null;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      const file = files[0];
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (event) => {
          onAdd({ url: event.target.result, type: "file" });
          handleClose();
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onAdd({ url: event.target.result, type: "file" });
        handleClose();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlSubmit = () => {
    if (imageUrl.trim()) {
      onAdd({ url: imageUrl.trim(), type: "url" });
      handleClose();
    }
  };

  return (
    <div className={`modal-overlay ${isClosing ? "modal-overlay--closing" : ""}`} onClick={handleClose}>
      <div className="modal" style={{ maxWidth: "500px" }} onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h3 className="modal__title">Добавить мем</h3>
          <button className="modal__close" onClick={handleClose}>
            ×
          </button>
        </div>

        <div className="modal__body">
          <div className="modal__field">
            <label className="modal__label">Способ добавления</label>
            <div className="modal__export-options">
              <div
                className={`modal__export-option ${uploadType === "url" ? "modal__export-option--active" : ""}`}
                onClick={() => setUploadType("url")}
              >
                <div className={`modal__custom-radio ${uploadType === "url" ? "modal__custom-radio--active" : ""}`}>
                  {uploadType === "url" && <div className="modal__custom-radio__dot"></div>}
                </div>
                <span>По ссылке</span>
              </div>
              <div
                className={`modal__export-option ${uploadType === "file" ? "modal__export-option--active" : ""}`}
                onClick={() => setUploadType("file")}
              >
                <div className={`modal__custom-radio ${uploadType === "file" ? "modal__custom-radio--active" : ""}`}>
                  {uploadType === "file" && <div className="modal__custom-radio__dot"></div>}
                </div>
                <span>Загрузить файл</span>
              </div>
            </div>
          </div>

          {uploadType === "url" && (
            <div className="modal__field">
              <label className="modal__label">URL изображения</label>
              <input
                type="text"
                className="modal__input"
                placeholder="https://example.com/image.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleUrlSubmit()}
              />
            </div>
          )}

          {uploadType === "file" && (
            <div className="modal__field">
              <label className="modal__label">Загрузить файл</label>
              <div
                className={`drag-drop-area ${dragActive ? "drag-active" : ""}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept="image/*"
                  style={{ display: "none" }}
                />
                <div className="drag-drop-content">
                  <span className="drag-drop-icon">📸</span>
                  <p>Перетащите изображение сюда или кликните для выбора</p>
                  <span className="drag-drop-hint">PNG, JPG, GIF до 10MB</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal__footer">
          <button className="modal__btn modal__btn--cancel" onClick={handleClose}>
            Отмена
          </button>
          {uploadType === "url" && (
            <button className="modal__btn modal__btn--submit" onClick={handleUrlSubmit} disabled={!imageUrl.trim()}>
              Добавить
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
