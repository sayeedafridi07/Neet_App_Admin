import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";
import { store } from "./store/store.js";
import { QueryClientProvider } from "@tanstack/react-query";
import { createQueryClient } from "./config/queryClient.js";

// Used outside an app (login, app selection); each app gets its own in AppScope
const queryClient = createQueryClient();

createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster />
      </BrowserRouter>
    </Provider>
  </QueryClientProvider>,
);
