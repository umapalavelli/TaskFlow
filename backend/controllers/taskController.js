import Task from '../models/Task.js';
import { sendError } from '../middleware/errors.js';

const allowed = ['title', 'description', 'status', 'priority', 'dueDate'];
const statuses = ['Pending', 'In Progress', 'Completed'];
const priorities = ['Low', 'Medium', 'High'];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isValidDateOnly(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

function normalizeDueDate(value) {
  if (value === null) return null;
  if (typeof value !== 'string' || !value.trim()) return undefined;

  const dateString = value.trim();
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(dateString);
  const isIsoDateTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})?$/.test(dateString);

  if (isDateOnly) {
    if (!isValidDateOnly(dateString)) return undefined;
    return new Date(`${dateString}T00:00:00.000Z`);
  }

  if (!isIsoDateTime) return undefined;
  const parts = dateString.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(?:Z|([+-])(\d{2}):(\d{2}))?$/);
  if (!parts) return undefined;
  const [, datePart, hour, minute, second = '0', , offsetHour, offsetMinute] = parts;
  if (!isValidDateOnly(datePart)) return undefined;
  if (Number(hour) > 23 || Number(minute) > 59 || Number(second) > 59) return undefined;
  if (offsetHour !== undefined && (Number(offsetHour) > 23 || Number(offsetMinute) > 59)) return undefined;

  const date = new Date(dateString);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export async function listTasks(req, res, next) {
  try {
    const filter = { user: req.user._id };
    if (req.query.status && ['Pending', 'In Progress', 'Completed'].includes(req.query.status)) filter.status = req.query.status;
    if (req.query.priority && ['Low', 'Medium', 'High'].includes(req.query.priority)) filter.priority = req.query.priority;
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 80) : '';
    if (search) {
      const escapedSearch = escapeRegex(search);
      filter.$or = [
        { title: { $regex: escapedSearch, $options: 'i' } },
        { description: { $regex: escapedSearch, $options: 'i' } }
      ];
    }
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json({ tasks });
  } catch (error) { next(error); }
}

export async function getTask(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return sendError(res, 404, 'NOT_FOUND', 'Task not found');
    res.json({ task });
  } catch (error) { next(error); }
}

export async function createTask(req, res, next) {
  try {
    const { title, description = '', status = 'Pending', priority = 'Medium', dueDate = null } = req.body;
    if (!title?.trim()) return sendError(res, 400, 'VALIDATION_ERROR', 'Task title is required');
    if (title.trim().length > 120) return sendError(res, 400, 'VALIDATION_ERROR', 'Title must be 120 characters or fewer');
    if (!['Pending', 'In Progress', 'Completed'].includes(status)) return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid task status');
    if (!['Low', 'Medium', 'High'].includes(priority)) return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid task priority');
    const task = await Task.create({ title: title.trim(), description, status, priority, dueDate: dueDate || null, user: req.user._id });
    res.status(201).json({ task });
  } catch (error) { next(error); }
}

export async function updateTask(req, res, next) {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Update data must be a JSON object');
    }

    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    if (Object.keys(updates).length === 0) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Provide at least one valid task field to update');
    }

    if (updates.title !== undefined) {
      if (typeof updates.title !== 'string') {
        return sendError(res, 400, 'VALIDATION_ERROR', 'Task title must be a string');
      }
      updates.title = updates.title.trim();
      if (!updates.title) return sendError(res, 400, 'VALIDATION_ERROR', 'Task title cannot be empty');
      if (updates.title.length > 120) return sendError(res, 400, 'VALIDATION_ERROR', 'Title must be 120 characters or fewer');
    }

    if (updates.description !== undefined) {
      if (typeof updates.description !== 'string') {
        return sendError(res, 400, 'VALIDATION_ERROR', 'Task description must be a string');
      }
      updates.description = updates.description.trim();
      if (updates.description.length > 1000) {
        return sendError(res, 400, 'VALIDATION_ERROR', 'Description must be 1000 characters or fewer');
      }
    }

    if (updates.status !== undefined && !statuses.includes(updates.status)) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid task status');
    }

    if (updates.priority !== undefined && !priorities.includes(updates.priority)) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid task priority');
    }

    if (updates.dueDate !== undefined) {
      const dueDate = normalizeDueDate(updates.dueDate);
      if (dueDate === undefined) return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid due date format');
      updates.dueDate = dueDate;
    }

    const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, updates, { new: true, runValidators: true });
    if (!task) return sendError(res, 404, 'NOT_FOUND', 'Task not found');
    res.json({ task });
  } catch (error) { next(error); }
}

export async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return sendError(res, 404, 'NOT_FOUND', 'Task not found');
    res.json({ message: 'Task deleted successfully' });
  } catch (error) { next(error); }
}
