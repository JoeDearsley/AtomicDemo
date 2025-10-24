import { useState, useEffect, useCallback } from "react";
import { TaskService } from "../../services/taskService";
import "./TaskListView.css";

function TaskListView({ onNavigate }) {
  const [tasks, setTasks] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [paginationData, setPaginationData] = useState({
    items: [],
    currentPage: 1,
    totalPages: 0,
    totalItems: 0,
    pageSize: 10,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  // Filtering state
  const [filters, setFilters] = useState({
    isCompleted: "",
    dueDate: "",
  });

  // Sorting state
  const [sortBy, setSortBy] = useState("id");
  const [sortOrder, setSortOrder] = useState("asc");

  // Fetch tasks on component mount and when pagination, filters, or sorting changes
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]); // Now includes fetchTasks as dependency

  // Update pagination when tasks or totalCount changes
  useEffect(() => {
    updatePagination();
  }, [updatePagination]); // Now includes updatePagination as dependency

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Build parameters object for API call
      const apiParams = {
        page: currentPage,
        pageSize: pageSize,
      };

      // Add filter parameters
      if (filters.isCompleted !== "") {
        apiParams.isCompleted = filters.isCompleted === "true";
      }

      // For date filter - find tasks with specific due date
      if (filters.dueDate) {
        apiParams.dueDate = filters.dueDate;
      }

      // Add sorting parameters
      if (sortBy && sortBy !== "") {
        apiParams.sortBy = sortBy;
        apiParams.desc = sortOrder === "desc";
      }

      // Pass all parameters to the API
      const response = await TaskService.getAllTasks(apiParams);

      // Handle the new response format with tasks and totalCount
      if (response && response.tasks) {
        let fetchedTasks = Array.isArray(response.tasks) ? response.tasks : [];
        let totalTaskCount = response.totalCount || 0;

        setTasks(fetchedTasks);
        setTotalCount(totalTaskCount);
      } else {
        // Fallback for backward compatibility
        setTasks(Array.isArray(response) ? response : []);
        setTotalCount(Array.isArray(response) ? response.length : 0);
      }
    } catch (err) {
      setError(err.message);
      setTasks([]); // Set empty array on error
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, filters, sortBy, sortOrder]);

  const updatePagination = useCallback(() => {
    // Ensure tasks is an array before processing
    if (!Array.isArray(tasks)) {
      setPaginationData({
        items: [],
        currentPage: 1,
        totalPages: 0,
        totalItems: 0,
        pageSize,
        hasNextPage: false,
        hasPreviousPage: false,
      });
      return;
    }

    // Since we're now doing server-side pagination, filtering, and sorting,
    // the API returns the exact tasks for the current page
    const totalPages = Math.ceil(totalCount / pageSize);

    const paginationInfo = {
      items: tasks, // Use tasks directly from API response
      currentPage,
      totalPages,
      totalItems: totalCount, // Use API totalCount
      pageSize,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
    };

    setPaginationData(paginationInfo);
  }, [tasks, totalCount, currentPage, pageSize]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
    setCurrentPage(1); // Reset to first page when filtering
  };

  const handleSortChange = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
    setCurrentPage(1); // Reset to first page when sorting
  };

  const handleToggleComplete = async (task) => {
    try {
      await TaskService.toggleTaskCompletion(task);
      await fetchTasks(); // Refresh the list
    } catch (err) {
      setError(`Failed to update task: ${err.message}`);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      try {
        await TaskService.deleteTask(taskId);
        await fetchTasks(); // Refresh the list
      } catch (err) {
        setError(`Failed to delete task: ${err.message}`);
      }
    }
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newPageSize) => {
    const newSize = parseInt(newPageSize);
    setPageSize(newSize);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      isCompleted: "",
      dueDate: "",
    });
    setCurrentPage(1);
  };

  if (loading) {
    return (
      <div className="task-list-view">
        <div className="loading">Loading tasks...</div>
      </div>
    );
  }

  return (
    <div className="task-list-view">
      <div className="task-list-header">
        <h1>Task Management</h1>
        <button
          className="btn btn-primary"
          onClick={() => onNavigate("create")}
        >
          + Create New Task
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError(null)} className="close-error">
            ×
          </button>
        </div>
      )}

      {/* Filters Section */}
      <div className="filters-section">
        <h3>Filters</h3>
        <div className="filters-grid">
          <div className="filter-group">
            <label>Status:</label>
            <select
              value={filters.isCompleted}
              onChange={(e) =>
                handleFilterChange("isCompleted", e.target.value)
              }
            >
              <option value="">All Tasks</option>
              <option value="false">Pending</option>
              <option value="true">Completed</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Due Date:</label>
            <input
              type="date"
              value={filters.dueDate}
              onChange={(e) => handleFilterChange("dueDate", e.target.value)}
            />
          </div>

          <div className="filter-actions">
            <button className="btn btn-secondary" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      <div className="results-summary">
        <span>
          Showing {paginationData.items?.length || 0} of{" "}
          {paginationData.totalItems || 0} tasks
        </span>
        <div className="page-size-selector">
          <label>Items per page:</label>
          <select
            value={pageSize}
            onChange={(e) => handlePageSizeChange(e.target.value)}
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
          </select>
        </div>
      </div>

      {/* Tasks Table */}
      <div className="tasks-table-container">
        <table className="tasks-table">
          <thead>
            <tr>
              <th onClick={() => handleSortChange("id")} className="sortable">
                ID {sortBy === "id" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th
                onClick={() => handleSortChange("title")}
                className="sortable"
              >
                Title {sortBy === "title" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th>Description</th>
              <th
                onClick={() => handleSortChange("isCompleted")}
                className="sortable"
              >
                Status{" "}
                {sortBy === "isCompleted" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th
                onClick={() => handleSortChange("dueDate")}
                className="sortable"
              >
                Due Date{" "}
                {sortBy === "dueDate" && (sortOrder === "asc" ? "↑" : "↓")}
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginationData.items?.length > 0 ? (
              paginationData.items.map((task) => (
                <tr
                  key={task.id}
                  className={task.isCompleted ? "completed-task" : ""}
                >
                  <td>{task.id}</td>
                  <td
                    className="task-title clickable"
                    onClick={() => onNavigate("view", task.id)}
                  >
                    {task.title}
                  </td>
                  <td className="task-description">
                    {task.description
                      ? task.description.length > 50
                        ? `${task.description.substring(0, 50)}...`
                        : task.description
                      : "-"}
                  </td>
                  <td>
                    <button
                      className={`status-toggle ${
                        task.isCompleted ? "completed" : "pending"
                      }`}
                      onClick={() => handleToggleComplete(task)}
                    >
                      {task.isCompleted ? "Completed" : "Pending"}
                    </button>
                  </td>
                  <td>
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString()
                      : "-"}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn btn-sm btn-info"
                        onClick={() => onNavigate("view", task.id)}
                        title="View/Edit Task"
                      >
                        📝
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeleteTask(task.id)}
                        title="Delete Task"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="no-tasks">
                  No tasks found.{" "}
                  {Object.values(filters).some((f) => f)
                    ? "Try adjusting your filters."
                    : "Create your first task!"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {paginationData.totalPages > 1 && (
        <div className="pagination">
          <button
            className="btn btn-secondary"
            disabled={!paginationData.hasPreviousPage}
            onClick={() => handlePageChange(currentPage - 1)}
          >
            Previous
          </button>

          <div className="page-numbers">
            {Array.from(
              { length: paginationData.totalPages },
              (_, i) => i + 1
            ).map((page) => (
              <button
                key={page}
                className={`btn ${
                  page === currentPage ? "btn-primary" : "btn-secondary"
                }`}
                onClick={() => handlePageChange(page)}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            className="btn btn-secondary"
            disabled={!paginationData.hasNextPage}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default TaskListView;
