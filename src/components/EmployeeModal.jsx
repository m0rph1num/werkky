import { useState, useEffect } from "react";

export default function EmployeeModal({ isOpen, onClose, onAdd }) {
  const [name, setName] = useState("");
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      setName("");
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

  const handleSubmit = () => {
    if (name.trim()) {
      onAdd(name.trim());
      handleClose();
    }
  };

  return (
    <div className={`modal-overlay ${isClosing ? "modal-overlay--closing" : ""}`} onClick={handleClose}>
      <div className={`modal ${isClosing ? "modal--closing" : ""}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h3 className="modal__title">Добавить сотрудника</h3>
          <button className="modal__close" onClick={handleClose}>
            ×
          </button>
        </div>

        <div className="modal__body">
          <div className="modal__field">
            <label className="modal__label">Имя сотрудника</label>
            <input
              type="text"
              className="modal__input"
              placeholder="Например: Александр"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSubmit()}
              autoFocus
            />
          </div>
        </div>

        <div className="modal__footer">
          <button className="modal__btn modal__btn--cancel" onClick={handleClose}>
            Отмена
          </button>
          <button className="modal__btn modal__btn--submit" onClick={handleSubmit}>
            Добавить
          </button>
        </div>
      </div>
    </div>
  );
}
