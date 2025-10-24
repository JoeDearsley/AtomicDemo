namespace TasksAPI.Services
{
    public interface ITaskService
    {
        Task<bool> DeleteTaskAsync(int id);
        Task<bool> UpdateTaskAsync(Models.Task updatedTask);
        Task<bool> CreateTaskAsync(Models.Task newTask);
        Task<(int totalCount, List<Models.Task> tasks)> GetTasksAsync(
            int page = 1,
            int pageSize = 10,
            bool? isCompleted = null,
            DateTime? dueDate = null,
            string? sortBy = null,
            bool desc = false);

        Task<Models.Task?> GetTaskByIdAsync(int id);
    }
}