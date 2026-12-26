// TEMPORARY SAMPLE DATA
// This file will be replaced by real backend data later.
// Keeping it in one place means only this file changes when MongoDB arrives.

// The logged-in user is added to the team list in Dashboard.jsx with this id.
export const CURRENT_USER_ID = 100;

// Returns a date string (YYYY-MM-DD) that is "days" away from today.
export function daysFromToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export const sampleTeamMembers = [
  { id: 1, name: "Robin Cooper", role: "Frontend Developer", email: "robin@example.com", status: "Active", lastSeen: "2 min. ago" },
  { id: 2, name: "Olive Kenji", role: "Backend Developer", email: "olive@example.com", status: "Active", lastSeen: "40 min. ago" },
  { id: 3, name: "Sophia Bennett", role: "UI/UX Designer", email: "sophia@example.com", status: "Recently Active", lastSeen: "4 hours ago" },
  { id: 4, name: "Marcus Levin", role: "Developer", email: "marcus@example.com", status: "Recently Active", lastSeen: "2 days ago" },
  { id: 5, name: "Maya Hart", role: "Tester", email: "maya@example.com", status: "Recently Active", lastSeen: "5 days ago" }
];

// A function, so every project gets its OWN copy of the sample tasks.
export function createSampleTasks(forLeader = false) {
  const tasks = [
    { id: 1, title: "Complete project design", description: "Finalize screens and colors.", status: "In Progress", priority: "High", category: "Design", dueDate: daysFromToday(2), assignedTo: 3 },
    { id: 2, title: "Develop login page", description: "Build the login form and validation.", status: "Done", priority: "Medium", category: "Development", dueDate: daysFromToday(-1), assignedTo: 1 },
    { id: 3, title: "Connect MongoDB", description: "Set up the database connection.", status: "To Do", priority: "High", category: "Development", dueDate: daysFromToday(5), assignedTo: 2 },
    { id: 4, title: "Build dashboard UI", description: "Create the overview and sidebar.", status: "In Progress", priority: "High", category: "Development", dueDate: daysFromToday(3), assignedTo: CURRENT_USER_ID },
    { id: 5, title: "Write project documentation", description: "Document features and setup steps.", status: "To Do", priority: "Low", category: "General", dueDate: daysFromToday(7), assignedTo: CURRENT_USER_ID },
    { id: 6, title: "Test registration flow", description: "Check every validation case.", status: "Done", priority: "Medium", category: "Research", dueDate: daysFromToday(-2), assignedTo: 5 },
    { id: 7, title: "Set up API routes", description: "Create the Express routes.", status: "In Progress", priority: "Medium", category: "Development", dueDate: daysFromToday(4), assignedTo: 2 },
    { id: 8, title: "Review team feedback", description: "Go through weekly feedback.", status: "Done", priority: "Low", category: "Meeting", dueDate: daysFromToday(-3), assignedTo: CURRENT_USER_ID }
  ];

  // A leader only manages, so in a leader's project these tasks go to a teammate
  return forLeader
    ? tasks.map((task) =>
        task.assignedTo === CURRENT_USER_ID ? { ...task, assignedTo: 4 } : task
      )
    : tasks;
}

export const sampleActivity = [
  { id: 1, type: "completed", text: "Robin Cooper completed “Develop login page”", time: "2 hours ago" },
  { id: 2, type: "progress", text: "Sophia Bennett started “Complete project design”", time: "5 hours ago" },
  { id: 3, type: "completed", text: "Maya Hart completed “Test registration flow”", time: "Yesterday" },
  { id: 4, type: "assigned", text: "Olive Kenji was assigned “Set up API routes”", time: "2 days ago" },
  { id: 5, type: "created", text: "The project workspace was created", time: "5 days ago" }
];