import Task from "../model/Task.js";
import { sendEmail } from "./emailService.js";

export async function sendDueTaskReminders() {
  const now = new Date();
  const twoHoursFromNow = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  const due = await Task.find({
    status: { $in: ["Confirmed", "Urgent"] },
    scheduledTime: { $gt: now, $lte: twoHoursFromNow },
    reminderSentAt: { $exists: false },
  }).populate("volunteer", "name email volunteerTaskReminders");

  for (const task of due) {
    if (!task.volunteer?.email || task.volunteer.volunteerTaskReminders === false) continue;
    const claimed = await Task.findOneAndUpdate(
      { _id: task._id, reminderSentAt: { $exists: false } },
      { reminderSentAt: new Date() },
      { new: true }
    );
    if (!claimed) continue;
    const sent = await sendEmail(task.volunteer.email, "volunteerTaskReminder", { name: task.volunteer.name, task });
    if (!sent) await Task.updateOne({ _id: task._id }, { $unset: { reminderSentAt: 1 } });
  }
}

export function startTaskReminderScheduler() {
  const run = () => sendDueTaskReminders().catch((error) => console.error("Task reminder check failed:", error.message));
  run();
  const timer = setInterval(run, 5 * 60 * 1000);
  timer.unref();
  return timer;
}
