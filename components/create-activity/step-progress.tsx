import React from "react";
import { Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

type ActivitySourceType = "catalog" | "manual";
type FormStep = 1 | 2 | 3;

interface StepProgressProps {
  currentStep: FormStep;
  activitySource: ActivitySourceType | null;
  onStartOver?: () => void;
}

export function StepProgress({
  currentStep,
  activitySource,
  onStartOver,
}: StepProgressProps) {
  const steps = [
    { number: 1, title: "Choose Source", description: "Select activity type" },
    {
      number: 2,
      title: "Activity Details",
      description:
        activitySource === "catalog" ? "Complete/customize activity" : "Enter details",
    },
    {
      number: 3,
      title: "Assign Credentials",
      description: "Link to your credentials",
    },
  ];

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center justify-between flex-1">
          {steps.map((step, index) => (
            <React.Fragment key={step.number}>
              <div className="flex flex-col items-center">
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors ${
                    currentStep === step.number
                      ? "bg-red-600 border-red-600 text-white"
                      : currentStep > step.number
                      ? "bg-green-600 border-green-600 text-white"
                      : "border-gray-300 text-gray-500"
                  }`}
                >
                  {currentStep > step.number ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    step.number
                  )}
                </div>
                <div className="mt-2 text-center">
                  <p
                    className={`text-sm font-medium ${
                      currentStep >= step.number ? "text-gray-900" : "text-gray-500"
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="text-xs text-gray-500">{step.description}</p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-4 transition-colors ${
                    currentStep > step.number ? "bg-green-600" : "bg-gray-300"
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
      {currentStep > 1 && onStartOver && (
        <div className="flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={onStartOver}
            className="text-gray-500 hover:text-gray-700"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Start Over
          </Button>
        </div>
      )}
    </div>
  );
}
