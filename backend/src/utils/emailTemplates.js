const baseWrapper = (title, bodyHtml) => `
  <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #161a2e;">
    <h2 style="color: #161a2e; margin-bottom: 4px;">${title}</h2>
    ${bodyHtml}
    <hr style="border: none; border-top: 1px solid #efebe1; margin: 24px 0;" />
    <p style="font-size: 12px; color: #9ea4c2;">
      You're receiving this email because you have an account on Trello Clone.
    </p>
  </div>
`;

const button = (url, label) => `
  <a href="${url}" style="display:inline-block;padding:12px 24px;background:#e8a33d;color:#161a2e;text-decoration:none;border-radius:6px;font-weight:600;margin:16px 0;">
    ${label}
  </a>
`;

const passwordResetTemplate = (name, resetUrl) =>
  baseWrapper(
    'Reset your password',
    `
      <p>Hi ${name},</p>
      <p>We received a request to reset your Trello Clone password. Click the button below to choose a new one. This link expires in 10 minutes.</p>
      ${button(resetUrl, 'Reset Password')}
      <p>If you did not request this, you can safely ignore this email — your password will remain unchanged.</p>
    `
  );

const welcomeTemplate = (name) =>
  baseWrapper(
    `Welcome to Trello Clone, ${name}!`,
    `<p>Your account has been created successfully. Start organizing your work by creating a workspace and a board.</p>`
  );

const taskAssignedTemplate = (name, task, assignedBy, taskUrl) =>
  baseWrapper(
    'You were assigned a task',
    `
      <p>Hi ${name},</p>
      <p><strong>${assignedBy}</strong> assigned you to the task:</p>
      <p style="font-size: 16px; font-weight: 600; background: #f6f4ef; padding: 12px 16px; border-radius: 8px;">${task.title}</p>
      ${task.dueDate ? `<p>Due: ${new Date(task.dueDate).toLocaleDateString()}</p>` : ''}
      ${button(taskUrl, 'View Task')}
    `
  );

const commentNotificationTemplate = (name, commenterName, task, commentText, taskUrl) =>
  baseWrapper(
    'New comment on your task',
    `
      <p>Hi ${name},</p>
      <p><strong>${commenterName}</strong> commented on <strong>${task.title}</strong>:</p>
      <p style="font-style: italic; background: #f6f4ef; padding: 12px 16px; border-radius: 8px;">"${commentText}"</p>
      ${button(taskUrl, 'View Comment')}
    `
  );

const dueDateReminderTemplate = (name, task, taskUrl) =>
  baseWrapper(
    'Task due soon',
    `
      <p>Hi ${name},</p>
      <p>This is a reminder that the following task is due soon:</p>
      <p style="font-size: 16px; font-weight: 600; background: #fdf6e8; padding: 12px 16px; border-radius: 8px;">${task.title}</p>
      <p>Due: <strong>${new Date(task.dueDate).toLocaleString()}</strong></p>
      ${button(taskUrl, 'View Task')}
    `
  );

const roleChangedTemplate = (name, oldRole, newRole) =>
  baseWrapper(
    'Your account role has changed',
    `
      <p>Hi ${name},</p>
      <p>Your role on Trello Clone has been updated by an administrator:</p>
      <p style="background: #f6f4ef; padding: 12px 16px; border-radius: 8px;">
        <strong>${oldRole}</strong> &rarr; <strong>${newRole}</strong>
      </p>
      <p>If you believe this was a mistake, please contact your workspace administrator.</p>
    `
  );

module.exports = {
  passwordResetTemplate,
  welcomeTemplate,
  taskAssignedTemplate,
  commentNotificationTemplate,
  dueDateReminderTemplate,
  roleChangedTemplate,
};
