import { useState, useRef } from "react";
import Sidebar from "../components/Sidebar";
import ProjectCard from "../components/ProjectCard";
import { useProjects } from "../hooks/useProjects";

export default function Dashboard() {
  const { projects, addProject, removeProject } = useProjects();
  const [showNew, setShowNew] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  const handleAdd = () => {
    const title = titleRef.current?.value.trim();
    if (!title) return;
    addProject(title);
    setShowNew(false);
  };

  return (
    <div className="flex">
      <Sidebar />

      <div className="flex-1 p-10">
        <h1 className="text-3xl font-bold">My Projects</h1>

        <button
          onClick={() => setShowNew(true)}
          className="mt-6 bg-blue-600 text-white px-6 py-2 rounded-lg"
        >
          + New Project
        </button>

        {showNew && (
          <div className="mt-4 p-4 bg-white shadow rounded-lg max-w-sm flex gap-2">
            <input
              ref={titleRef}
              placeholder="Project title..."
              className="flex-1 border p-2 rounded"
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              autoFocus
            />
            <button
              onClick={handleAdd}
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              Save
            </button>
            <button
              onClick={() => setShowNew(false)}
              className="bg-gray-300 text-gray-700 px-4 py-2 rounded"
            >
              Cancel
            </button>
          </div>
        )}

        {projects.length === 0 ? (
          <p className="mt-10 text-gray-500">
            No projects yet. Create your first project to get started.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-6 mt-10">
            {projects.map((p) => (
              <ProjectCard
                key={p.id}
                id={p.id}
                title={p.title}
                date={new Date(p.updatedAt).toLocaleDateString()}
                noteCount={p.notes.length}
                instrument={p.instrument}
                onDelete={() => removeProject(p.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
