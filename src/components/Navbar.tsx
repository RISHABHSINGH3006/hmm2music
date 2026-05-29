import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="flex justify-between items-center px-10 py-4 shadow">
      <h1 className="text-2xl font-bold">Hum2Music</h1>

      <div className="space-x-6">
        <Link to="/" className="text-gray-700">Home</Link>
        <Link to="/dashboard" className="text-gray-700">Dashboard</Link>
        <Link to="/editor" className="text-gray-700">Editor</Link>
        <Link to="/daw" className="text-gray-700 font-semibold">DAW</Link>
      </div>
    </nav>
  );
}
