import React, { createContext, useState, useCallback } from "react";

export const ModalContext = createContext();

export const ModalContextProvider = ({ children }) => {
  const [modal, setModal] = useState({
    isOpen: false,
    options: {
      title: "",
      message: "",
      onConfirm: null,
      confirmText: "OK",
      showCancel: true,
    },
  });

  const openModal = useCallback((options) => {
    setModal({ isOpen: true, options });
  }, []);

  const closeModal = useCallback(() => {
    setModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const showConfirmation = useCallback(
    (options) => {
      openModal({ ...options, showCancel: true });
    },
    [openModal]
  );

  const showAlert = useCallback(
    (options) => {
      openModal({ ...options, showCancel: false, confirmText: "Close" });
    },
    [openModal]
  );

  return (
    <ModalContext.Provider
      value={{ modal, openModal, closeModal, showConfirmation, showAlert }}
    >
      {children}
    </ModalContext.Provider>
  );
};
