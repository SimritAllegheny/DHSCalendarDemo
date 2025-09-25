import { useState, useMemo } from 'react';
import './DHSCalendarView.css';

/**
 * DHSCalendarView - A customizable calendar component for task management
 *
 * @param {Object} props - Component props
 * @param {Array} props.tasks - Array of task objects with structure: { id, title, date, category, metadata }
 * @param {Function} props.onTaskClick - Callback when a task is clicked (task, dayDate) => void
 * @param {Function} props.onMonthChange - Callback when month changes (year, month) => void
 * @param {Function} props.dayTemplate - Custom render function for day cells (dayInfo, defaultRender) => JSX
 * @param {Function} props.taskTemplate - Custom render function for tasks (task, defaultRender) => JSX
 * @param {Date} props.initialDate - Initial date to display (defaults to today)
 * @param {Object} props.categoryColors - Map of category names to colors
 * @param {string} props.className - Additional CSS class for the container
 */
const DHSCalendarView = ({
	tasks = [],
	onTaskClick = () => {},
	onMonthChange = () => {},
	dayTemplate = null,
	taskTemplate = null,
	initialDate = new Date(),
	categoryColors = {},
	className = '',
}) => {
	const [currentDate, setCurrentDate] = useState(initialDate);

	// Date utility functions
	const getMonthInfo = (date) => {
		const year = date.getFullYear();
		const month = date.getMonth();
		const firstDay = new Date(year, month, 1);
		const lastDay = new Date(year, month + 1, 0);
		const startDate = new Date(firstDay);
		const endDate = new Date(lastDay);

		// Adjust to start on Sunday
		startDate.setDate(startDate.getDate() - startDate.getDay());

		// Ensure we have complete weeks (6 weeks total for consistent grid)
		endDate.setDate(endDate.getDate() + (41 - (lastDay.getDate() + firstDay.getDay())));

		return { year, month, firstDay, lastDay, startDate, endDate };
	};

	const monthInfo = useMemo(() => getMonthInfo(currentDate), [currentDate]);

	// Generate calendar days
	const calendarDays = useMemo(() => {
		const days = [];
		const current = new Date(monthInfo.startDate);

		while (current <= monthInfo.endDate) {
			days.push(new Date(current));
			current.setDate(current.getDate() + 1);
		}

		return days;
	}, [monthInfo]);

	// Group tasks by date
	const tasksByDate = useMemo(() => {
		const grouped = {};

		tasks.forEach((task) => {
			const dateKey = task.date instanceof Date ? task.date.toDateString() : new Date(task.date).toDateString();

			if (!grouped[dateKey]) {
				grouped[dateKey] = [];
			}
			grouped[dateKey].push(task);
		});

		return grouped;
	}, [tasks]);

	// Navigation handlers
	const navigateMonth = (direction) => {
		const newDate = new Date(currentDate);
		newDate.setMonth(newDate.getMonth() + direction);
		setCurrentDate(newDate);
		onMonthChange(newDate.getFullYear(), newDate.getMonth());
	};

	// Default task renderer
	const defaultTaskRender = (task) => (
		<div
			key={task.id}
			className="dhs-calendar-task"
			onClick={(e) => {
				e.stopPropagation();
				onTaskClick(task, task.date);
			}}
		>
			<div className="dhs-task-header">
				<span className="dhs-task-id-title">
					<span className="dhs-task-id">{task.id}</span> - {task.title}
				</span>
			</div>
			<div className="dhs-task-metadata">
				<span
					className="dhs-task-category-dot"
					style={{
						backgroundColor: categoryColors[task.category] || '#ccc',
					}}
				></span>
				<span className="dhs-task-meta-text">{task.metadata || ''}</span>
			</div>
		</div>
	);

	// Default day renderer
	const defaultDayRender = (dayInfo) => {
		const { date, isCurrentMonth, dayTasks } = dayInfo;
		const taskCount = dayTasks.length;

		return (
			<div className={`dhs-calendar-day ${isCurrentMonth ? 'current-month' : 'other-month'}`}>
				<div className="dhs-day-header">
					<span className="dhs-day-number">{date.getDate()}</span>
					{taskCount > 0 && <span className="dhs-task-count">{taskCount}</span>}
				</div>
				<div className="dhs-day-tasks">
					{dayTasks.map((task) => (taskTemplate ? taskTemplate(task, defaultTaskRender) : defaultTaskRender(task)))}
				</div>
			</div>
		);
	};

	// Month names
	const monthNames = [
		'January',
		'February',
		'March',
		'April',
		'May',
		'June',
		'July',
		'August',
		'September',
		'October',
		'November',
		'December',
	];

	const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

	return (
		<div className={`dhs-calendar-view ${className}`}>
			{/* Month Navigation */}
			<div className="dhs-calendar-header">
				<button className="dhs-nav-button" onClick={() => navigateMonth(-1)} aria-label="Previous month">
					&lt;
				</button>
				<h2 className="dhs-month-year">
					{monthNames[monthInfo.month]} {monthInfo.year}
				</h2>
				<button className="dhs-nav-button" onClick={() => navigateMonth(1)} aria-label="Next month">
					&gt;
				</button>
			</div>

			{/* Day Names Header */}
			<div className="dhs-calendar-day-names">
				{dayNames.map((dayName) => (
					<div key={dayName} className="dhs-day-name">
						{dayName}
					</div>
				))}
			</div>

			{/* Calendar Grid */}
			<div className="dhs-calendar-grid">
				{calendarDays.map((day, index) => {
					const dateKey = day.toDateString();
					const dayTasks = tasksByDate[dateKey] || [];
					const isCurrentMonth = day.getMonth() === monthInfo.month;

					const dayInfo = {
						date: day,
						isCurrentMonth,
						dayTasks,
						index,
					};

					return (
						<div key={dateKey} className="dhs-calendar-day-container">
							{dayTemplate ? dayTemplate(dayInfo, defaultDayRender) : defaultDayRender(dayInfo)}
						</div>
					);
				})}
			</div>
		</div>
	);
};

export default DHSCalendarView;
