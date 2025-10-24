import { useState, useEffect, useCallback } from "react";
import { TaskService } from "../../services/taskService";
import "./TaskViewEdit.css";

function TaskViewEdit({ taskId, onNavigate, mode = "view" }) {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(mode === "edit");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    isCompleted: false,
    dueDate: "",
  });

  useEffect(() => {
    if (taskId) {
      fetchTask();
    }
  }, [taskId, fetchTask]);

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || "",
        description: task.description || "",
        isCompleted: task.isCompleted || false,
        dueDate: task.dueDate ? task.dueDate.split("T")[0] : "", // Convert to YYYY-MM-DD format
      });
    }
  }, [task]);

  const fetchTask = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedTask = await TaskService.getTaskById(taskId);
      setTask(fetchedTask);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setError("Title is required");
      return;
    }

    if (formData.title.length > 100) {
      setError("Title cannot exceed 100 characters");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      // Prepare task data
      const taskData = {
        id: taskId,
        title: formData.title.trim(),
        isCompleted: formData.isCompleted,
      };

      // Add description if provided
      if (formData.description.trim()) {
        taskData.description = formData.description.trim();
      }

      // Add due date if provided
      if (formData.dueDate) {
        taskData.dueDate = formData.dueDate;
      }

      await TaskService.updateTask(taskId, taskData);

      // Refresh task data
      await fetchTask();
      setIsEditing(false);
    } catch (err) {
      setError("Failed to update task: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (
      window.confirm(
        "Are you sure you want to delete this task? This action cannot be undone."
      )
    ) {
      try {
        await TaskService.deleteTask(taskId);
        onNavigate("list"); // Navigate back to list after deletion
      } catch (err) {
        setError("Failed to delete task: " + err.message);
      }
    }
  };

  const handleToggleComplete = async () => {
    try {
      await TaskService.toggleTaskCompletion(task);
      await fetchTask(); // Refresh task data
    } catch (err) {
      setError("Failed to update task status: " + err.message);
    }
  };

  const handleCancel = () => {
    if (task) {
      setFormData({
        title: task.title || "",
        description: task.description || "",
        isCompleted: task.isCompleted || false,
        dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
      });
    }
    setIsEditing(false);
    setError(null);
  };

  if (loading) {
    return (
      <div className="task-view-edit">
        <div className="loading">Loading task...</div>
      </div>
    );
  }

  if (error && !task) {
    return (
      <div className="task-view-edit">
        <div className="error-container">
          <h2>Error Loading Task</h2>
          <p className="error-message">{error}</p>
          <button
            className="btn btn-primary"
            onClick={() => onNavigate("list")}
          >
            Back to Task List
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="task-view-edit">
      <div className="task-header">
        <div className="header-actions">
          <button
            className="btn btn-secondary"
            onClick={() => onNavigate("list")}
          >
            ← Back to Tasks
          </button>
          <h1>{isEditing ? "Edit Task" : "View Task"}</h1>
        </div>

        {!isEditing && (
          <div className="view-actions">
            <button className="btn btn-info" onClick={() => setIsEditing(true)}>
              ✏️ Edit
            </button>
            <button
              className={`btn ${
                task?.isCompleted ? "btn-warning" : "btn-success"
              }`}
              onClick={handleToggleComplete}
            >
              {task?.isCompleted ? "↩️ Mark Pending" : "✅ Mark Complete"}
            </button>
            <button className="btn btn-danger" onClick={handleDelete}>
              🗑️ Delete
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError(null)} className="close-error">
            ×
          </button>
        </div>
      )}

      <div className="task-content">
        {isEditing ? (
          // Edit Mode
          <form onSubmit={handleSave} className="edit-form">
            <div className="form-group">
              <label htmlFor="title">
                Title <span className="required">*</span>
                <span className="character-count">
                  ({formData.title.length}/100 characters)
                </span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter task title"
                required
                maxLength="100"
                disabled={saving}
                className={`form-control ${
                  formData.title.length > 100 ? "error" : ""
                }`}
              />
              {formData.title.length > 100 && (
                <div className="field-error">
                  Title cannot exceed 100 characters
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter task description (optional)"
                rows="6"
                disabled={saving}
                className="form-control"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="dueDate">Due Date</label>
                <input
                  type="date"
                  id="dueDate"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleInputChange}
                  disabled={saving}
                  className="form-control"
                />
              </div>

              <div className="form-group checkbox-group">
                <label htmlFor="isCompleted" className="checkbox-label">
                  <input
                    type="checkbox"
                    id="isCompleted"
                    name="isCompleted"
                    checked={formData.isCompleted}
                    onChange={handleInputChange}
                    disabled={saving}
                  />
                  <span className="checkbox-text">Mark as completed</span>
                </label>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={handleCancel}
                className="btn btn-secondary"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={
                  saving ||
                  !formData.title.trim() ||
                  formData.title.length > 100
                }
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        ) : (
          // View Mode
          <div className="view-content">
            <div className="task-details">
              <div className="detail-group">
                <label>Task ID:</label>
                <span className="detail-value">#{task?.id}</span>
              </div>

              <div className="detail-group">
                <label>Title:</label>
                <span className="detail-value task-title">{task?.title}</span>
              </div>

              <div className="detail-group">
                <label>Status:</label>
                <span
                  className={`status-badge ${
                    task?.isCompleted ? "completed" : "pending"
                  }`}
                >
                  {task?.isCompleted ? "Completed" : "Pending"}
                </span>
              </div>

              {task?.description && (
                <div className="detail-group">
                  <label>Description:</label>
                  <div className="detail-value description">
                    {task.description}
                  </div>
                </div>
              )}

              {task?.dueDate && (
                <div className="detail-group">
                  <label>Due Date:</label>
                  <span className="detail-value due-date">
                    {new Date(task.dueDate).toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
              )}

              <div className="detail-group">
                <label>Created:</label>
                <span className="detail-value">
                  {task?.createdAt
                    ? new Date(task.createdAt).toLocaleString()
                    : "Unknown"}
                </span>
              </div>

              {task?.updatedAt && task.updatedAt !== task.createdAt && (
                <div className="detail-group">
                  <label>Last Updated:</label>
                  <span className="detail-value">
                    {new Date(task.updatedAt).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {!task?.description && !task?.dueDate && (
              <div className="empty-details">
                <p>
                  This task has minimal details. Click "Edit" to add more
                  information.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default TaskViewEdit;
