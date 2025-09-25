"use client";

import { useState } from "react";
import { CopilotChat } from "@copilotkit/react-ui";
import { Dashboard } from "../components/Dashboard";
import { AppLayout } from "../components/layout/AppLayout";
import { CustomAssistantMessage } from "../components/AssistantMessage";
import { prompt } from "../lib/prompt";
import { useCopilotReadable } from "@copilotkit/react-core";

export default function Home() {
  const [currentView, setCurrentView] = useState('dashboard');

  useCopilotReadable({
    description: "Current time",
    value: new Date().toLocaleTimeString(),
  });

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      // Future views will be added here
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen">
      {/* Main content area */}
      <div className="flex-1 overflow-auto bg-gray-50">
        <AppLayout currentView={currentView} onViewChange={setCurrentView}>
          {renderCurrentView()}
        </AppLayout>
      </div>

      {/* Fixed right sidebar with CopilotChat */}
      <div className="w-80 border-l border-gray-200 bg-white flex-shrink-0">
        <CopilotChat
          instructions={prompt}
          AssistantMessage={CustomAssistantMessage}
          labels={{
            title: "Data Assistant",
            initial: "Hello, I'm here to help you understand your data. How can I help?",
            placeholder: "Ask about sales, trends, or metrics...",
          }}
          className="h-full w-full"
        />
      </div>
    </div>
  );
}
