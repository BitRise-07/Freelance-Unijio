import { createContext, useCallback, useContext, useState } from "react";
import EnquiryModal from "../components/forms/EnquiryModal.jsx";

const EnquiryModalContext = createContext(null);

export function EnquiryModalProvider({ children }) {
  const [request, setRequest] = useState(null);
  const openEnquiry = useCallback((options = {}) => {
    setRequest({
      serviceType: options.serviceType || "general",
      courseName: options.courseName || "",
      collegeName: options.collegeName || "",
    });
  }, []);
  const closeEnquiry = useCallback(() => setRequest(null), []);

  return (
    <EnquiryModalContext.Provider value={{ openEnquiry }}>
      {children}
      {request && (
        <EnquiryModal request={request} onClose={closeEnquiry} />
      )}
    </EnquiryModalContext.Provider>
  );
}

export function useEnquiryModal() {
  const context = useContext(EnquiryModalContext);
  if (!context) {
    throw new Error("useEnquiryModal must be used inside EnquiryModalProvider.");
  }
  return context;
}
