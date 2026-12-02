import { BrowserRouter, Route, Routes, useParams } from "react-router-dom";
import NglPage from "./pages/NglPage";
import NotFoundPage from "./pages/NotFoundPage";

function HandleRoute() {
  const { handle } = useParams<{ handle: string }>();
  if (!handle || !/^@[a-zA-Z0-9_.-]+$/.test(handle)) {
    return <NotFoundPage />;
  }

  return <NglPage slug={handle.slice(1)} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/:handle" element={<HandleRoute />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
