/**
 * TaskService - Sample service for fetching task data
 *
 * This simulates an API service that would fetch tasks based on month/year parameters.
 * In a real application, this would make HTTP requests to your backend API.
 */

import sampleData from '../data/sampleTasks.json';

/**
 * Simulates an API delay
 * @param {number} ms - Milliseconds to delay
 * @returns {Promise} Promise that resolves after delay
 */
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Fetches tasks for a specific month and year
 * @param {number} year - The year to fetch tasks for
 * @param {number} month - The month to fetch tasks for (0-based, 0 = January)
 * @returns {Promise<Array>} Promise that resolves to array of tasks
 */
export const fetchTasksForMonth = async (year, month) => {
	console.log(`🔄 Fetching tasks for ${month + 1}/${year}...`);

	// Simulate API delay
	await delay(500);

	try {
		// In a real app, this would be an HTTP request like:
		// const response = await fetch(`/api/tasks?year=${year}&month=${month + 1}`);
		// return response.json();

		// For demo, filter sample data by month/year
		const filteredTasks = sampleData.tasks.filter((task) => {
			const taskDate = new Date(task.date);
			return taskDate.getFullYear() === year && taskDate.getMonth() === month;
		});

		// Add some random tasks for other months to make it interesting
		let tasksToReturn = [...filteredTasks];

		// Add demo tasks for different months
		if (month === 9 && year === 2025) {
			// October 2025
			tasksToReturn = [
				{
					id: 'T019',
					title: 'Halloween Planning',
					date: '2025-10-31',
					category: 'meeting',
					metadata: '3:00 PM',
				},
				{
					id: 'T020',
					title: 'Q4 Review',
					date: '2025-10-15',
					category: 'documentation',
					metadata: 'Quarterly report',
				},
				{
					id: 'T021',
					title: 'System Maintenance',
					date: '2025-10-20',
					category: 'deployment',
					metadata: 'Scheduled downtime',
				},
			];
		} else if (month === 7 && year === 2025) {
			// August 2025
			tasksToReturn = [
				{
					id: 'T022',
					title: 'Summer Cleanup',
					date: '2025-08-15',
					category: 'development',
					metadata: 'Code refactoring',
				},
				{
					id: 'T023',
					title: 'Vacation Planning',
					date: '2025-08-05',
					category: 'meeting',
					metadata: '10:00 AM',
				},
			];
		}

		console.log(`✅ Fetched ${tasksToReturn.length} tasks for ${month + 1}/${year}`);
		return tasksToReturn;
	} catch (error) {
		console.error('❌ Failed to fetch tasks:', error);
		throw new Error(`Failed to fetch tasks for ${month + 1}/${year}`);
	}
};

/**
 * Get category colors configuration
 * @returns {Object} Map of category names to colors
 */
export const getCategoryColors = () => {
	return sampleData.categoryColors;
};
