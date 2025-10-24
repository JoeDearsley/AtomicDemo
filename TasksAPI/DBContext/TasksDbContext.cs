using Microsoft.EntityFrameworkCore;

namespace TasksAPI.DBContext
{
    public class TasksDbContext : DbContext
    {
        public TasksDbContext(DbContextOptions<TasksDbContext> options) : base(options) { }

        public DbSet<Models.Task> Tasks { get; set; }
    }
}