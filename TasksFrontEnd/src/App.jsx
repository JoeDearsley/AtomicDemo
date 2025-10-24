import { useState } from "react";
import TaskListView from "./components/TaskListView/TaskListView.jsx";
import TaskViewEdit from "./components/TaskViewEdit/TaskViewEdit.jsx";
import "./App.css";

function App() {
  const [currentView, setCurrentView] = useState("list"); // "list", "create", "view", "edit"
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const handleNavigate = (view, taskId = null) => {
    setCurrentView(view);
    setSelectedTaskId(taskId);
  };

  const handleTaskCreated = () => {
    // Switch back to list view after successful task creation
    setCurrentView("list");
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case "create":
        return (
          <CreateTaskPage
            onTaskCreated={handleTaskCreated}
            onNavigate={handleNavigate}
          />
        );

      case "view":
      case "edit":
        return (
          <TaskViewEdit
            taskId={selectedTaskId}
            mode={currentView}
            onNavigate={handleNavigate}
          />
        );

      case "list":
      default:
        return <TaskListView onNavigate={handleNavigate} />;
    }
  };

  return <div className="app">{renderCurrentView()}</div>;
}

export default App;
