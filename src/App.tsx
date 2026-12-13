import { SiteLayout } from "./components/SiteLayout";
import About from "./pages/About";
import BipsBurps from "./pages/BipsBurps";
import LifePainterly from "./pages/LifePainterly";
import Learn, { indiaCohort, LearnPage } from "./pages/Learn";
import Thoughts from "./pages/Thoughts";
import DrinkThis from "./proposals/drinkthis/DrinkThis";
import PortfolioApp from "./portfolio/PortfolioApp";
import { usePath } from "./portfolio/nav";

export default function App() {
  const path = usePath();

  if (path === "/life" || path === "/life/painterly") {
    document.title = "Life";
    return <LifePainterly />;
  }

  if (path === "/drinkthis") {
    document.title = "DrinkThis · Proposal by Salil Naik";
    return <DrinkThis />;
  }

  if (path === "/learn") {
    document.title = "Learn with Salil";
    return <Learn />;
  }

  if (["/bips&burps", "/bips%26burps", "/bips-burps"].includes(path)) {
    document.title = "Bips & Burps";
    return <BipsBurps />;
  }

  if (path === "/portfolio" || path.startsWith("/portfolio/")) {
    return <PortfolioApp path={path} />;
  }

  if (path === "/course") {
    document.title = "Learn with Salil · India";
    return <LearnPage c={indiaCohort} />;
  }

  document.title = "Salil Naik";

  if (path === "/" || path === "/thoughts") {
    return (
      <SiteLayout>
        {path === "/" ? <About /> : <Thoughts />}
      </SiteLayout>
    );
  }

  return <main>Page not found.</main>;
}
