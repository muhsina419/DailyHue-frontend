import { useEffect, useState } from 'react';
import axios from '../api/axios';
import { Task } from '../types';

const TaskList = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    axios
      .get<Task[]>('/tasks/')
      .then((res) => setTasks(res.data))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h2 className="text-2xl font-semibold mb-4">✅ Task List</h2>
      {error && <div className="text-red-500">Error: {error}</div>}
      <ul className="space-y-4">
        {tasks.map((task) => (
          <li
            key={task.id}
            className={`p-4 border rounded-lg shadow-sm ${
              task.completed ? 'bg-green-100' : 'bg-white'
            }`}
          >
            <h3 className="text-lg font-medium">{task.title}</h3>
            <p className="text-sm text-gray-700">{task.description || 'No description'}</p>
            <p className="text-xs text-gray-500">
              Created: {new Date(task.created_at).toLocaleString()}
              <br />
              Updated: {new Date(task.updated_at).toLocaleString()}
            </p>
            <p className={`mt-2 font-semibold ${task.completed ? 'text-green-700' : 'text-yellow-600'}`}>
              Status: {task.completed ? 'Completed' : 'Pending'}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TaskList;
