import { Task } from '../types';

// Store timeout IDs in a simple in-memory map to manage them.
const scheduledNotifications: Map<number, number> = new Map();

/**
 * Requests permission from the user to show notifications.
 * @returns {Promise<boolean>} - Resolves to true if permission is granted, false otherwise.
 */
const requestPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) {
    console.log("This browser does not support desktop notification");
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  // Fix: The original OR condition was redundant and caused a linting error.
  // This simplified condition correctly checks if permission has not been explicitly denied,
  // covering the 'default' case where a permission prompt is needed.
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

/**
 * Schedules a notification for a given task, or cancels it if it's no longer valid (e.g., completed).
 * @param {Task} task - The task object.
 */
export const scheduleNotification = async (task: Task) => {
  if (task.id === undefined) return;

  // Always cancel any previously scheduled notification for this task.
  cancelNotification(task.id);

  // Check if conditions are met to schedule a new notification.
  if (task.reminder === undefined || !task.time || task.completed) {
    return;
  }
  
  const permissionGranted = await requestPermission();
  if (!permissionGranted) {
    console.log("Notification permission not granted.");
    return;
  }
  
  const notificationTime = new Date(`${task.date}T${task.time}`);
  notificationTime.setMinutes(notificationTime.getMinutes() - task.reminder);
  
  const delay = notificationTime.getTime() - Date.now();

  if (delay > 0) {
    const timeoutId = window.setTimeout(() => {
      navigator.serviceWorker.ready.then(registration => {
        // Fix: The 'vibrate' property is not in the standard NotificationOptions type.
        // Casting the options object to 'any' allows its use while satisfying TypeScript.
        registration.showNotification(task.title, {
          body: task.description || `This task is due soon!`,
          icon: '/icon-192x192.png',
          vibrate: [200, 100, 200],
          tag: `task-${task.id}` // Tag prevents duplicate notifications for the same task
        } as NotificationOptions);
        scheduledNotifications.delete(task.id!);
      });
    }, delay);

    scheduledNotifications.set(task.id, timeoutId);
  }
};

/**
 * Cancels a scheduled notification for a given task ID.
 * @param {number} taskId - The ID of the task.
 */
export const cancelNotification = (taskId: number) => {
  if (scheduledNotifications.has(taskId)) {
    clearTimeout(scheduledNotifications.get(taskId));
    scheduledNotifications.delete(taskId);
  }
};
