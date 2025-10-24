using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Moq;
using NUnit.Framework;
using TasksAPI.Controllers;
using TasksAPI.DBContext;
using TasksAPI.Services;

namespace TasksAPI.Tests
{
    [TestFixture]
    public class TaskControllerTests
    {
        private TasksDbContext _dbContext;
        private Mock<ITaskService> _taskServiceMock;
        private TaskController _controller;

        [SetUp]
        public void Setup()
        {
            var options = new DbContextOptionsBuilder<TasksDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;
            _dbContext = new TasksDbContext(options);

            // Seed data
            _dbContext.Tasks.AddRange(new List<Models.Task>
            {
                new Models.Task { Id = 1, Title = "Task 1", IsCompleted = false, DueDate = DateTime.Today },
                new Models.Task { Id = 2, Title = "Task 2", IsCompleted = true, DueDate = DateTime.Today.AddDays(1) },
                new Models.Task { Id = 3, Title = "Task 3", IsCompleted = false, DueDate = DateTime.Today.AddDays(2) }
            });
            _dbContext.SaveChanges();

            _taskServiceMock = new Mock<ITaskService>();
            _controller = new TaskController(_dbContext, _taskServiceMock.Object);
        }

        [Test]
        public async System.Threading.Tasks.Task GetTasks_ReturnsPaginatedFilteredSortedResults()
        {
            var result = await _controller.GetTasks(page: 1, pageSize: 2, isCompleted: false, dueDate: null, sortBy: "title", desc: false) as OkObjectResult;
            Assert.That(result, Is.Not.Null);

            dynamic data = result.Value;
            Assert.That(data?.pageSize, Is.EqualTo(2));
            Assert.That(data?.tasks, Is.Not.Null);
            Assert.That(((IEnumerable<Models.Task>)data.tasks).Count(), Is.EqualTo(2));
            Assert.That(((IEnumerable<Models.Task>)data.tasks).All(t => !t.IsCompleted), Is.True);
        }

        [Test]
        public async System.Threading.Tasks.Task GetTask_ReturnsTask_WhenExists()
        {
            var result = await _controller.GetTask(1) as OkObjectResult;
            Assert.That(result, Is.Not.Null);
            var task = result.Value as Models.Task;
            Assert.That(task?.Id, Is.EqualTo(1));
        }

        [Test]
        public async System.Threading.Tasks.Task GetTask_ReturnsNotFound_WhenNotExists()
        {
            var result = await _controller.GetTask(999);
            Assert.That(result, Is.TypeOf<NotFoundResult>());
        }

        [Test]
        public async System.Threading.Tasks.Task CreateTask_ReturnsCreated_WhenSuccessful()
        {
            var newTask = new Models.Task { Id = 10, Title = "New Task", IsCompleted = false };
            _taskServiceMock.Setup(s => s.CreateTaskAsync(newTask)).ReturnsAsync(true);

            var result = await _controller.CreateTask(newTask) as CreatedAtActionResult;
            Assert.That(result, Is.Not.Null);
            Assert.That(result?.ActionName, Is.EqualTo("GetTask"));
        }

        [Test]
        public async System.Threading.Tasks.Task CreateTask_ReturnsConflict_WhenDuplicate()
        {
            var newTask = new Models.Task { Title = "Duplicate Task", IsCompleted = false };
            _taskServiceMock.Setup(s => s.CreateTaskAsync(It.IsAny<Models.Task>())).ReturnsAsync(false);

            var result = await _controller.CreateTask(newTask) as ObjectResult;
            Assert.That(result, Is.Not.Null);
            Assert.That(result?.StatusCode, Is.EqualTo(409));
        }

        [Test]
        public async System.Threading.Tasks.Task UpdateTask_ReturnsNoContent_WhenSuccessful()
        {
            var updatedTask = new Models.Task { Id = 1, Title = "Updated", IsCompleted = true };
            _taskServiceMock.Setup(s => s.UpdateTaskAsync(updatedTask)).ReturnsAsync(true);

            var result = await _controller.UpdateTask(1, updatedTask);
            Assert.That(result, Is.TypeOf<NoContentResult>());
        }

        [Test]
        public async System.Threading.Tasks.Task UpdateTask_ReturnsNotFound_WhenNotExists()
        {
            // Replace all instances of Assert.IsInstanceOf<NotFoundResult>(result);
            // with the following line:

            var updatedTask = new Models.Task { Id = 999, Title = "Not Found", IsCompleted = true };
            _taskServiceMock.Setup(s => s.UpdateTaskAsync(updatedTask)).ReturnsAsync(false);

            var result = await _controller.UpdateTask(999, updatedTask);
            Assert.That(result, Is.TypeOf<NotFoundResult>());
        }

        [Test]
        public async System.Threading.Tasks.Task DeleteTask_ReturnsNoContent_WhenSuccessful()
        {
            _taskServiceMock.Setup(s => s.DeleteTaskAsync(1)).ReturnsAsync(true);

            var result = await _controller.DeleteTask(1);
            Assert.That(result, Is.TypeOf<NoContentResult>());
        }

        [Test]
        public async System.Threading.Tasks.Task DeleteTask_ReturnsNotFound_WhenNotExists()
        {
            _taskServiceMock.Setup(s => s.DeleteTaskAsync(999)).ReturnsAsync(false);
            var result = await _controller.DeleteTask(999);
            Assert.That(result, Is.TypeOf<NotFoundResult>());
        }
    }
}