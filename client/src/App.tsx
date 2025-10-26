import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LazyRoute } from "./components/LazyRoute";
import { lazy } from "react";

// Lazy load pages for better performance
const Home = lazy(() => import("./pages/Home"));
const CreateCharacter = lazy(() => import("./pages/CreateCharacter"));
const Campaign = lazy(() => import("./pages/CampaignImproved"));
const NotFound = lazy(() => import("./pages/NotFound"));

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"}>
        <LazyRoute component={() => import("./pages/Home")} />
      </Route>
      <Route path="/campaign/:id/create-character">
        <LazyRoute component={() => import("./pages/CreateCharacter")} />
      </Route>
      <Route path="/campaign/:id">
        <LazyRoute component={() => import("./pages/CampaignImproved")} />
      </Route>
      <Route path={"/404"}>
        <LazyRoute component={() => import("./pages/NotFound")} />
      </Route>
      {/* Final fallback route */}
      <Route>
        <LazyRoute component={() => import("./pages/NotFound")} />
      </Route>
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="dark"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
