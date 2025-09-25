import { useState, useEffect, useCallback } from 'react';
import DHSTaskCalendarView from './components/DHSTaskCalendarView';
import { taskTemplate as defaultTaskTemplate } from './components/TaskTemplate';
import { fetchTasksForMonth, getCategoryColors } from './services/TaskService';
import './App.css';

function App() {
	const [tasks, setTasks] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);
	const [currentMonth, setCurrentMonth] = useState({
		year: 2025,
		month: 8, // September (0-based)
	});

	// Get category colors from service
	const categoryColors = getCategoryColors();

	// Load tasks for current month
	const loadTasksForMonth = useCallback(async (year, month) => {
		setLoading(true);
		setError(null);

		try {
			const fetchedTasks = await fetchTasksForMonth(year, month);

			// Convert date strings to Date objects
			const tasksWithDates = fetchedTasks.map((task) => ({
				...task,
				date: new Date(task.date),
			}));

			setTasks(tasksWithDates);
			setCurrentMonth({ year, month });
		} catch (err) {
			setError(`Failed to load tasks: ${err.message}`);
			console.error('Error loading tasks:', err);
		} finally {
			setLoading(false);
		}
	}, []);

	// Load initial data on mount
	useEffect(() => {
		loadTasksForMonth(currentMonth.year, currentMonth.month);
	}, []); // Only run on mount

	// Handle task clicks
	const handleTaskClick = (task, dayDate) => {
		alert(`Clicked task: ${task.title}\nID: ${task.id}\nDate: ${dayDate.toDateString()}`);
	};

	// Handle month changes - this is where the magic happens!
	const handleMonthChange = useCallback(
		async (year, month) => {
			console.log(`🔄 Month navigation: ${month + 1}/${year}`);
			await loadTasksForMonth(year, month);
		},
		[loadTasksForMonth],
	);

	// Task template using imported template function
	const taskTemplate = (task, defaultRender) =>
		defaultTaskTemplate(task, defaultRender, categoryColors, handleTaskClick);

	return (
		<div className="app">
			<div
				className="app-main"
				style={{ marginTop: '2rem', marginBottom: '2rem', marginLeft: '5rem', marginRight: '5rem' }}
			>
				<DHSTaskCalendarView
					tasks={tasks}
					onTaskClick={handleTaskClick}
					onMonthChange={handleMonthChange} // Event bubbles up here!
					categoryColors={categoryColors}
					taskTemplate={taskTemplate}
					initialDate={new Date(currentMonth.year, currentMonth.month, 25)}
					className={`demo-calendar ${loading ? 'loading' : ''}`}
				/>
			</div>
			<footer>
				<p>&copy; {new Date().getFullYear()} DHS Calendar Demo</p>
			</footer>
		</div>
	);
}

export default App;
