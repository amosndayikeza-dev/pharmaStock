// ============================================================
// Coque de l'application : Sidebar fixe + Header fixe
// + zone <main> seule scrollable
// - h-screen + overflow-hidden : verrouille le shell à 100vh
// - <main> overflow-y-auto : le contenu défile à l'intérieur
// ============================================================
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function AppShell() {
  return (
    <div className="h-screen flex bg-surface-canvas overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
