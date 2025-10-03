import React, { useContext } from "react";
import { ModalContext } from "../../context/ModalContext";
import "./modal.scss";

function Modal() {
  const { modal, closeModal } = useContext(ModalContext);

  if (!modal.isOpen) {
    return null;
  }

  const { title, message, onConfirm, confirmText, showCancel } = modal.options;

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    closeModal();
  };

  const handleCancel = () => {
    closeModal();
  };

  return (
    <div className="modal-overlay" onClick={handleCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title || "Confirmation"}</h2>
          <button onClick={handleCancel} className="close-btn">
            &times;
          </button>
        </div>
        <div className="modal-body">
          <p>{message}</p>
        </div>
        <div className="modal-footer">
          {showCancel && (
            <button onClick={handleCancel} className="btn-secondary">
              Cancel
            </button>
          )}
          <button onClick={handleConfirm} className="btn-primary">
            {confirmText || "OK"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Modal;
