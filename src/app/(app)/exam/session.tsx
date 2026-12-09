import { Stack } from "expo-router";

import { ExamScreen } from "@/features/exam/screens/ExamScreen";

export default function ExamSessionRoute() {
  return (
    <>
      {/* A swipe back would drop the exam: leaving goes through a dialog. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      <ExamScreen />
    </>
  );
}
