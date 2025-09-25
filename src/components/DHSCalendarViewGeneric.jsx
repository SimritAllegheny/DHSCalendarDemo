import { useState, useMemo } from 'react';
import './DHSCalendarViewGeneric.css';

/**
 * DHSCalendarView - A completely generic, reusable calendar component
 *
 * This component is completely agnostic about the data it displays.
 * It only provides the calendar grid structure and navigation.
 * All business logic and item rendering is handled by wrapper components.
 *
 * @param {Object} props - Component props
 * @param {Array} props.items - Array of items to display (any structure)
 * @param {Function} props.itemTemplate - Function to render each item (item, defaultRender) => JSX
 * @param {Function} props.onItemClick - Callback when an item is clicked (item, date) => void
 * @param {Function} props.onMonthChange - Callback when month changes (year, month) => void
 * @param {Function} props.dayTemplate - Custom render function for day cells (dayInfo, defaultRender) => JSX
 * @param {Date} props.initialDate - Initial date to display (defaults to today)
 * @param {string} props.className - Additional CSS class for the container
 */
const DHSCalendarView = ({
	items = [],
	itemTemplate = null,
	onItemClick = () => {},
	onMonthChange = () => {},
	dayTemplate = null,
	initialDate = new Date(),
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

	// Group items by date - completely generic
	const itemsByDate = useMemo(() => {
		const grouped = {};

		items.forEach((item) => {
			// Allow flexible date property access
			let itemDate = item.date;
			if (typeof itemDate === 'string') {
				itemDate = new Date(itemDate);
			}

			const dateKey = itemDate.toDateString();

			if (!grouped[dateKey]) {
				grouped[dateKey] = [];
			}
			grouped[dateKey].push(item);
		});

		return grouped;
	}, [items]);

	// Navigation handlers
	const navigateMonth = (direction) => {
		const newDate = new Date(currentDate);
		newDate.setMonth(newDate.getMonth() + direction);
		setCurrentDate(newDate);
		onMonthChange(newDate.getFullYear(), newDate.getMonth());
	};

	// Default item renderer - minimal, generic
	const defaultItemRender = (item) => (
		<div
			key={item.id || Math.random()}
			className="dhs-calendar-item"
			onClick={(e) => {
				e.stopPropagation();
				onItemClick(item, item.date);
			}}
		>
			<div className="dhs-item-content">{item.toString ? item.toString() : JSON.stringify(item)}</div>
		</div>
	);

	// Default day renderer
	const defaultDayRender = (dayInfo) => {
		const { date, isCurrentMonth, dayItems } = dayInfo;
		const itemCount = dayItems.length;

		return (
			<div className={`dhs-calendar-day ${isCurrentMonth ? 'current-month' : 'other-month'}`}>
				<div className="dhs-day-header">
					<span className="dhs-day-number">{date.getDate()}</span>
					{itemCount > 0 && <span className="dhs-item-count">{itemCount}</span>}
				</div>
				<div className="dhs-day-items">
					{dayItems.map((item) => (itemTemplate ? itemTemplate(item, defaultItemRender) : defaultItemRender(item)))}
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
					const dayItems = itemsByDate[dateKey] || [];
					const isCurrentMonth = day.getMonth() === monthInfo.month;

					const dayInfo = {
						date: day,
						isCurrentMonth,
						dayItems,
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
