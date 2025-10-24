import { test, expect } from "@playwright/test";

// Helper function to generate unique test data
function generateTaskData() {
  const timestamp = Date.now();
  return {
    title: `Test Task ${timestamp}`,
    description: `Test description for task ${timestamp}`,
    dueDate: "2024-12-31",
  };
}

test.describe("Critical Task Management Tests", () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the home page before each test
    await page.goto("/");
  });

  test("should create and delete a task", async ({ page }) => {
    const testTask = generateTaskData();

    // Verify we're on the task list page
    await expect(
      page.getByRole("heading", { name: "Task Management" })
    ).toBeVisible();

    // Navigate to create task page
    await page.getByRole("button", { name: "+ Create New Task" }).click();

    // Verify we're on the create page
    await expect(
      page.getByRole("heading", { name: "Create New Task" })
    ).toBeVisible();

    // Fill out the form
    await page.getByLabel("Title *").fill(testTask.title);
    await page.getByLabel("Description").fill(testTask.description);

    // Submit the form
    await page.getByRole("button", { name: "Create Task" }).click();

    // Wait for navigation back to task list
    await expect(
      page.getByRole("heading", { name: "Task Management" })
    ).toBeVisible({ timeout: 10000 });

    // Wait for the task list to load
    await page.waitForTimeout(2000);

    // Verify the new task appears in the list
    await expect(
      page.getByRole("row", { name: new RegExp(testTask.title) })
    ).toBeVisible({ timeout: 10000 });

    // Now delete the task - click edit button to go to task details
    await page
      .getByRole("row", { name: new RegExp(testTask.title) })
      .getByRole("button", { name: "📝" })
      .click();

    // Set up dialog handler before clicking delete
    page.on("dialog", async (dialog) => {
      expect(dialog.message()).toContain(
        "Are you sure you want to delete this task?"
      );
      await dialog.accept();
    });

    // Click delete button
    await page.getByRole("button", { name: "🗑️ Delete" }).click();

    // Should navigate back to task list
    await expect(
      page.getByRole("heading", { name: "Task Management" })
    ).toBeVisible({ timeout: 10000 });

    // Verify task is no longer in the list
    await expect(
      page.getByRole("row", { name: new RegExp(testTask.title) })
    ).not.toBeVisible();
  });

  test("should create, edit and delete a task", async ({ page }) => {
    const testTask = generateTaskData();

    // Create a task
    await page.getByRole("button", { name: "+ Create New Task" }).click();
    await page.getByLabel("Title *").fill(testTask.title);
    await page.getByLabel("Description").fill(testTask.description);
    await page.getByRole("button", { name: "Create Task" }).click();

    // Wait for return to task list
    await expect(
      page.getByRole("heading", { name: "Task Management" })
    ).toBeVisible({ timeout: 10000 });

    // Wait for the task list to load
    await page.waitForTimeout(2000);

    // Edit the task
    await page
      .getByRole("row", { name: new RegExp(testTask.title) })
      .getByRole("button", { name: "📝" })
      .click();

    // Click the edit button to enter edit mode
    await page.getByRole("button", { name: "✏️ Edit" }).click();

    // Update the task
    const updatedTitle = `Updated ${testTask.title}`;
    await page.getByLabel("Title *").fill(updatedTitle);
    await page.getByLabel("Description").fill("Updated description");

    // Save changes
    await page.getByRole("button", { name: "Save Changes" }).click();

    // Should return to view mode
    await expect(
      page.getByRole("heading", { name: "View Task" })
    ).toBeVisible();

    // Verify updated content is displayed
    await expect(page.getByText(updatedTitle)).toBeVisible();

    // Now delete the task
    page.on("dialog", async (dialog) => {
      await dialog.accept();
    });

    await page.getByRole("button", { name: "🗑️ Delete" }).click();

    // Should navigate back to task list
    await expect(
      page.getByRole("heading", { name: "Task Management" })
    ).toBeVisible({ timeout: 10000 });

    // Verify task is no longer in the list
    await expect(
      page.getByRole("row", { name: new RegExp(updatedTitle) })
    ).not.toBeVisible();
  });
});
