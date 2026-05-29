import { Link } from "react-router-dom";

export default function Sidebar() {
  return (
    <div className="w-64 h-screen bg-gray-100 shadow-lg p-6">
      <h2 className="font-bold text-lg mb-6">Menu</h2>

      <div className="space-y-4">
        <Link to="/dashboard" className="block">🏠 Dashboard</Link>
        <Link to="/editor" className="block">🎵 Music Editor</Link>
        <Link to="/daw" className="block">🎹 DAW Studio</Link>
        <Link to="#" className="block">⚙️ Settings</Link>
      </div>
    </div>
  );
}
