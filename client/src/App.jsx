import AppRouter from "./routes/AppRouter.jsx";
import { EnquiryModalProvider } from "./contexts/EnquiryModalContext.jsx";

export default function App() {
  return (
    <EnquiryModalProvider>
      <AppRouter />
    </EnquiryModalProvider>
  );
}
