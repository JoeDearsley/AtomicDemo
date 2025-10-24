using Microsoft.EntityFrameworkCore;
using TasksAPI.DBContext;

namespace TasksAPI.Services
{
    public class TaskService : ITaskService
    {
        private readonly TasksDbContext _context;

        public TaskService(TasksDbContext context)
        {
            _context = context;
        }

        public async Task<bool> CreateTaskAsync(Models.Task newTask)
        {
            //check to see if task with same id exists
            var existingTask = await _context.Tasks.FindAsync(newTask.Id);
            {
                if (existingTask != null)
                    return false;
            }
            var task = _context.Tasks.Add(newTask);
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeleteTaskAsync(int id)
        {
            var task = await _context.Tasks.FindAsync(id);
            if (task == null)
                return false;

            _context.Tasks.Remove(task);
            await _context.SaveChangesAsync();
            return true;
        }



        public async Task<bool> UpdateTaskAsync(Models.Task updatedTask)
        {
            //only update if the tasks exists
            if (_context.Tasks.Any(x => x.Id == updatedTask.Id))
            {
                var task = _context.Tasks.Update(updatedTask);
                await _context.SaveChangesAsync();
                return true;
            }
            return false;
        }

        public async Task<(int totalCount, List<Models.Task> tasks)> GetTasksAsync(
            int page = 1,
            int pageSize = 10,
            bool? isCompleted = null,
            DateTime? dueDate = null,
            string? sortBy = null,
            bool desc = false)
        {
            var query = _context.Tasks.AsQueryable();

            // Filtering
            if (isCompleted.HasValue)
                query = query.Where(t => t.IsCompleted == isCompleted.Value);

            if (dueDate.HasValue)
                query = query.Where(t => t.DueDate.HasValue && t.DueDate.Value.Date == dueDate.Value.Date);

            // Sorting
            query = sortBy?.ToLower() switch
            {
                "title" => desc ? query.OrderByDescending(t => t.Title) : query.OrderBy(t => t.Title),
                "duedate" => desc ? query.OrderByDescending(t => t.DueDate) : query.OrderBy(t => t.DueDate),
                "iscompleted" => desc ? query.OrderByDescending(t => t.IsCompleted) : query.OrderBy(t => t.IsCompleted),
                _ => query.OrderBy(t => t.Id)
            };

            // Pagination
            var totalCount = await query.CountAsync();
            var tasks = await query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return (totalCount, tasks);
        }

        public async Task<Models.Task?> GetTaskByIdAsync(int id)
        {
            return await _context.Tasks.FindAsync(id);
        }
    }
}