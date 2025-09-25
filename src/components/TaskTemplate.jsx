/**
 * TaskTemplate - Simple task rendering template for the calendar
 *
 * This file contains a single task template function for consistent task display.
 */

/**
 * Task template - renders a standard task with ID, title, and metadata
 * @param {Object} task - Task object with id, title, category, metadata
 * @param {Function} defaultRender - Default render function from DHSCalendarView
 * @param {Object} categoryColors - Map of category names to colors
 * @param {Function} onTaskClick - Click handler function
 * @returns {JSX.Element} Rendered task component
 */
export const taskTemplate = (task, defaultRender, categoryColors, onTaskClick) => (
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

/**
 * Category colors configuration
 */
export const categoryColors = {
	development: '#3b82f6', // Blue
	meeting: '#10b981', // Green
	documentation: '#f59e0b', // Amber
	deployment: '#ef4444', // Red
	bugfix: '#8b5cf6', // Purple
};
