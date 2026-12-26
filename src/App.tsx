import { lazy, Suspense } from "react";
import { HomeHub } from "./components/HomeHub";
import { useHashRoute } from "./hooks/useHashRoute";
import { useSettings } from "./hooks/useSettings";

const QuizPage = lazy(() =>
  import("./components/QuizPage").then((module) => ({
    default: module.QuizPage,
  })),
);

export function App() {
  const [route, navigate] = useHashRoute();
  const [settingsData, updateSettings] = useSettings();

  if (route === "home") {
    return (
      <HomeHub
        settingsData={settingsData}
        updateSettings={updateSettings}
        navigate={navigate}
      />
    );
  }

  return (
    <Suspense
      fallback={<div className="min-h-screen bg-white dark:bg-slate-900" />}
    >
      <QuizPage
        key={route}
        mode={route}
        settingsData={settingsData}
        updateSettings={updateSettings}
        navigate={navigate}
      />
    </Suspense>
  );
}
