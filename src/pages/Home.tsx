import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div>
      <Navbar />

      <section className="text-center mt-20">
        <h1 className="text-5xl font-bold">Turn Your Humming Into Real Music 🎵</h1>

        <p className="mt-4 text-lg text-gray-600">
          Record your voice, choose instruments, and let AI create your perfect melody.
        </p>

        <Link to="/dashboard">
          <button className="mt-8 bg-blue-600 text-white px-8 py-3 rounded-lg text-lg">
            Start Creating →
          </button>
        </Link>
      </section>

      <section className="mt-20 px-20 grid grid-cols-3 gap-10">
        <div className="p-6 shadow rounded-xl bg-white">
          <h3 className="text-xl font-semibold">🎤 Record Humming</h3>
          <p className="text-gray-600 mt-2">Capture melody ideas using your mic.</p>
        </div>

        <div className="p-6 shadow rounded-xl bg-white">
          <h3 className="text-xl font-semibold">🎸 Choose Instruments</h3>
          <p className="text-gray-600 mt-2">Convert your voice into piano, guitar & more.</p>
        </div>

        <div className="p-6 shadow rounded-xl bg-white">
          <h3 className="text-xl font-semibold">🤖 Auto Generate Music</h3>
          <p className="text-gray-600 mt-2">AI creates full music using your melody.</p>
        </div>
      </section>
    </div>
  );
}
