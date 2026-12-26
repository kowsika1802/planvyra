import { useState } from "react";

function CalendarView({ tasks = [] }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const today = new Date();

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const getTasksForDate = (day) => {
    return tasks.filter((task) => {
      if (!task.dueDate) return false;

      // Avoid timezone issues with date-only values such as YYYY-MM-DD.
      const dateValue = String(task.dueDate).split("T")[0];
      const [taskYear, taskMonth, taskDay] = dateValue
        .split("-")
        .map(Number);

      return (
        taskDay === day &&
        taskMonth === month + 1 &&
        taskYear === year
      );
    });
  };

  const hasTasksThisMonth = tasks.some((task) => {
    if (!task.dueDate) return false;

    const dateValue = String(task.dueDate).split("T")[0];
    const [taskYear, taskMonth] = dateValue.split("-").map(Number);

    return taskYear === year && taskMonth === month + 1;
  });

  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <button onClick={previousMonth} aria-label="Previous month">
          ←
        </button>

        <h2>
          {currentDate.toLocaleString("default", {
            month: "long",
            year: "numeric",
          })}
        </h2>

        <button onClick={nextMonth} aria-label="Next month">
          →
        </button>
      </div>

      <div className="calendar-grid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
          (day) => (
            <div className="calendar-day-name" key={day}>
              {day}
            </div>
          )
        )}

        {Array.from({ length: firstDay }).map((_, index) => (
          <div className="calendar-cell empty" key={`empty-${index}`} />
        ))}

        {Array.from({ length: daysInMonth }).map((_, index) => {
          const day = index + 1;
          const dayTasks = getTasksForDate(day);

          const isToday =
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear();

          return (
            <div
              className={`calendar-cell ${isToday ? "today" : ""}`}
              key={day}
            >
              <strong>{day}</strong>

              {dayTasks.map((task) => (
                <div className="calendar-task" key={task.id}>
                  {task.title}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {!hasTasksThisMonth && (
        <div className="calendar-empty-state">
          <div className="calendar-empty-icon">📅</div>
          <h3>No tasks scheduled</h3>
          <p>
            There are no tasks with due dates in this month.
            Add a due date to a task and it will appear here.
          </p>
        </div>
      )}
    </div>
  );
}

export default CalendarView;