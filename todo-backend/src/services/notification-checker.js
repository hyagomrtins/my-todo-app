const db = require('../db');
const { v4: uuidv4 } = require('uuid');

function checkNotifications() {
  console.log('[NotificationChecker] Checking for due soon and overdue tasks...');
  const now = new Date();
  
  // Tasks due in exactly 24 hours (for 'due_soon' notification)
  // We look for tasks due within the next 24 hours that haven't been notified yet
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
  const currentIso = now.toISOString();

  // 1. Due soon notifications
  const dueSoonTasks = db.prepare(`
    SELECT t.id, t.title, t.userId, t.dueDate 
    FROM tasks t
    LEFT JOIN notifications n ON t.id = n.taskId AND n.type = 'due_soon'
    WHERE t.status != 'completed' 
      AND t.dueDate IS NOT NULL 
      AND t.dueDate > ?
      AND t.dueDate <= ?
      AND n.id IS NULL
  `).all(currentIso, tomorrow);

  const insertNotification = db.prepare(`
    INSERT INTO notifications (id, userId, type, title, message, taskId, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  let newNotifications = 0;

  db.transaction(() => {
    for (const task of dueSoonTasks) {
      insertNotification.run(
        uuidv4(),
        task.userId,
        'due_soon',
        'Tarefa próxima do vencimento',
        `Ei, sua tarefa "${task.title}" vence amanhã!`,
        task.id,
        new Date().toISOString()
      );
      newNotifications++;
    }
  })();

  // 2. Overdue notifications
  const overdueTasks = db.prepare(`
    SELECT t.id, t.title, t.userId, t.dueDate 
    FROM tasks t
    LEFT JOIN notifications n ON t.id = n.taskId AND n.type = 'overdue'
    WHERE t.status != 'completed' 
      AND t.dueDate IS NOT NULL 
      AND t.dueDate < ?
      AND n.id IS NULL
  `).all(currentIso);

  db.transaction(() => {
    for (const task of overdueTasks) {
      insertNotification.run(
        uuidv4(),
        task.userId,
        'overdue',
        'Tarefa Atrasada',
        `A tarefa "${task.title}" está atrasada!`,
        task.id,
        new Date().toISOString()
      );
      newNotifications++;
    }
  })();

  if (newNotifications > 0) {
    console.log(`[NotificationChecker] Generated ${newNotifications} new notifications.`);
  }
}

function startNotificationChecker() {
  // Check every 5 minutes (300000 ms)
  setInterval(checkNotifications, 300000);
  
  // Also run once on startup after 5 seconds to not block server init
  setTimeout(checkNotifications, 5000);
}

module.exports = { startNotificationChecker, checkNotifications };
