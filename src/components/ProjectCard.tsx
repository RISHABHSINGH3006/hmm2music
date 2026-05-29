import { Link } from "react-router-dom";

type Props = {
  id: string;
  title: string;
  date: string;
  noteCount: number;
  instrument: string;
  onDelete: () => void;
};

export default function ProjectCard({ id, title, date, noteCount, instrument, onDelete }: Props) {
  return (
    <div className="p-5 shadow rounded-lg bg-white relative">
      <Link to={`/editor?project=${id}`} className="block">
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="text-gray-500 text-sm mt-1">{date}</p>
        <div className="flex gap-3 mt-2 text-xs text-gray-400">
          <span>{instrument}</span>
          <span>{noteCount} notes</span>
        </div>
      </Link>
      <button
        onClick={(e) => {
          e.preventDefault();
          onDelete();
        }}
        className="absolute top-3 right-3 text-gray-400 hover:text-red-600 text-lg leading-none"
        title="Delete project"
      >
        ×
      </button>
    </div>
  );
}
