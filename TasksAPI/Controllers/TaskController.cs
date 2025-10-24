using Microsoft.AspNetCore.Mvc;
using TasksAPI.DBContext;
using TasksAPI.Services;

namespace TasksAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TaskController : ControllerBase
    {
        private readonly TasksDbContext _context;
        private readonly ITaskService _taskService;

        public TaskController(TasksDbContext context, ITaskService taskService)
        {
            _context = context;
            _taskService = taskService;
        }

        // GET: api/task
        [HttpGet]
        public async Task<IActionResult> GetTasks(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10,
            [FromQuery] bool? isCompleted = null,
            [FromQuery] DateTime? dueDate = null,
            [FromQuery] string? sortBy = null,
            [FromQuery] bool desc = false)
        {
            var (totalCount, tasks) = await _taskService.GetTasksAsync(page, pageSize, isCompleted, dueDate, sortBy, desc);

            return Ok(new
            {
                totalCount,
                page,
                pageSize,
                tasks
            });
        }

        // GET: api/task/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetTask(int id)
        {
            var task = await _taskService.GetTaskByIdAsync(id);
            if (task == null)
                return NotFound();
            return Ok(task);
        }

        // POST: api/task
        [HttpPost]
        public async Task<IActionResult> CreateTask([FromBody] Models.Task task)
        {
            var created = await _taskService.CreateTaskAsync(task);
            if (!created)
                return Conflict("A task with the same ID already exists.");
            return CreatedAtAction(nameof(GetTask), new { id = task.Id }, task);
        }

        // PUT: api/task/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTask(int id, [FromBody] Models.Task updatedTask)
        {
            if (id != updatedTask.Id)
                return BadRequest("ID in route and body do not match.");

            var updated = await _taskService.UpdateTaskAsync(updatedTask);
            if (!updated)
                return NotFound();
            return NoContent();
        }

        // DELETE: api/task/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTask(int id)
        {
            var deleted = await _taskService.DeleteTaskAsync(id);
            if (!deleted)
                return NotFound();

            return NoContent();
        }
    }
}
