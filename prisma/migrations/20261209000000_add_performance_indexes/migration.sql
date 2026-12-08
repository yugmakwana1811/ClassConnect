-- Add indexes for frequently filtered relations and ordered classroom lists.
CREATE INDEX "ClassEnrollment_studentId_idx" ON "ClassEnrollment"("studentId");
CREATE INDEX "Submission_studentId_idx" ON "Submission"("studentId");
CREATE INDEX "Submission_assignmentId_status_idx" ON "Submission"("assignmentId", "status");
CREATE INDEX "Quiz_classId_published_idx" ON "Quiz"("classId", "published");
CREATE INDEX "QuizQuestion_quizId_order_idx" ON "QuizQuestion"("quizId", "order");
CREATE INDEX "QuizAttempt_studentId_idx" ON "QuizAttempt"("studentId");
CREATE INDEX "QuizAttempt_quizId_idx" ON "QuizAttempt"("quizId");
CREATE INDEX "Announcement_classId_publishedAt_idx" ON "Announcement"("classId", "publishedAt");
CREATE INDEX "Resource_classId_createdAt_idx" ON "Resource"("classId", "createdAt");
CREATE INDEX "AttendanceRecord_studentId_idx" ON "AttendanceRecord"("studentId");
CREATE INDEX "AttendanceRecord_classId_date_idx" ON "AttendanceRecord"("classId", "date");
CREATE INDEX "Feedback_submissionId_approved_idx" ON "Feedback"("submissionId", "approved");
CREATE INDEX "AssignmentAttachment_assignmentId_idx" ON "AssignmentAttachment"("assignmentId");
CREATE INDEX "AIContentGeneration_userId_createdAt_idx" ON "AIContentGeneration"("userId", "createdAt");
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");
