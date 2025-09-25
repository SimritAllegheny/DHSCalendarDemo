import { useMemo } from 'react';
import DHSCalendarView from './DHSCalendarViewGeneric';
import './DHSTaskCalendarView.css';

/**
 * DHSTaskCalendarView - Task-specific wrapper around the generic DHSCalendarView
 *
 * This component handles all task-related business logic and data transformation,
 * while using the generic DHSCalendarView for the calendar infrastructure.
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
const DHSTaskCalendarView = ({
	tasks = [],
	onTaskClick = () => {},
	onMonthChange = () => {},
	dayTemplate = null,
	taskTemplate = null,
	initialDate = new Date(),
	categoryColors = {},
	className = '',
}) => {
	// Transform tasks to generic items format
	const items = useMemo(
		() =>
			tasks.map((task) => ({
				...task,
				// Ensure date is a Date object
				date: task.date instanceof Date ? task.date : new Date(task.date),
			})),
		[tasks],
	);

	// Default task renderer with task-specific structure
	const defaultTaskRender = (task) => (
		<div
			key={task.id}
			className="dhs-task-item"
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

	// Item template handler - bridges between generic calendar and task-specific logic
	const itemTemplateHandler = (item, defaultRender) => {
		// If a custom task template is provided, use it
		if (taskTemplate) {
			return taskTemplate(item, defaultTaskRender);
		}

		// Otherwise use our default task renderer
		return defaultTaskRender(item);
	};

	// Day template handler - adds task-specific logic to day rendering
	const dayTemplateHandler = (dayInfo, defaultRender) => {
		// Transform generic dayItems back to tasks for the template
		const taskDayInfo = {
			...dayInfo,
			dayTasks: dayInfo.dayItems, // Rename for task context
			tasks: dayInfo.dayItems, // Alternative name
		};

		// If a custom day template is provided, use it
		if (dayTemplate) {
			return dayTemplate(taskDayInfo, defaultRender);
		}

		// Otherwise use the default render
		return defaultRender(dayInfo);
	};

	// Item click handler - transforms generic item click to task click
	const itemClickHandler = (item, date) => {
		onTaskClick(item, date);
	};

	return (
		<DHSCalendarView
			items={items}
			itemTemplate={itemTemplateHandler}
			onItemClick={itemClickHandler}
			onMonthChange={onMonthChange}
			dayTemplate={dayTemplateHandler}
			initialDate={initialDate}
			className={`dhs-task-calendar ${className}`}
		/>
	);
};

export default DHSTaskCalendarView;
