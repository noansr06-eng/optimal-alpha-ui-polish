# Permanent development workflow: mandatory instructions

These are the owner's rules, given on 2026-12-24. Follow them EVERY time you work on the owner's projects, especially OPTIMAL. They are permanent development rules, not optional suggestions.

## 1. Use available tools, plugins and skills

- Before starting a task, inspect the available tools, plugins, integrations, and installed skills that could improve the work.
- Use relevant tools and skills whenever they provide a genuine benefit to the project.
- Don't ignore available resources and unnecessarily do everything manually.
- For design work, use relevant design tools and references.
- For coding, use relevant coding tools, documentation, and verification tools.
- Research established industry standards and well-built applications when appropriate.
- Don't install or use unnecessary tools just for the sake of using them.
- If a useful tool is unavailable, explain the limitation.

## 2. Double-check all work before declaring it complete

Never assume your work is correct just because you finished writing the code.

Before completing ANY task:

- Review every relevant change.
- Check for broken functionality.
- Check for syntax errors, runtime errors, and console errors.
- Check that existing features still work.
- Check for regressions caused by your changes.
- Check responsiveness, especially on iPhone-sized screens.
- Check navigation, buttons, forms, and interactive elements.
- Verify that the implementation matches the original instructions.
- Run available tests, builds, and other appropriate checks.
- Fix problems you discover and repeat the verification process.

Do not claim something works unless you have actually verified it.

If something cannot be tested, explicitly explain what remains unverified.

## 3. GitHub must always be updated

After completing and verifying a task:

1. Update the appropriate files in the GitHub repository.
2. Commit and push the completed changes to the correct branch.
3. Make sure the push actually succeeds.
4. Verify that GitHub contains the latest changes.
5. Never overwrite unrelated work or discard existing changes.
6. Never claim that GitHub is updated if the push failed.

### Detailed GitHub documentation

Every completed task must include a detailed development update in the repository. Explain:

- What was changed.
- Which features were added.
- Which features were improved.
- Which bugs were fixed.
- Which files were modified or created.
- How the implementation works.
- What tests were performed.
- What passed and what failed.
- Any remaining limitations or unfinished work.

Keep the development documentation updated so another AI assistant, including ChatGPT, can inspect the repository and understand exactly what happened without needing the entire conversation.

Use a consistent development log or changelog. Update the relevant README or project documentation when necessary.

## 4. Always provide a copy-and-paste development report in the chat

Whenever you finish a task, provide a complete, organized report directly in the conversation. It must be easy to copy and paste into ChatGPT. Use this structure:

```
PROJECT:
CURRENT DEVELOPMENT STAGE:
TASK COMPLETED:

1. CHANGES MADE
   Explain every important change in detail.
2. NEW FEATURES
   Explain each new feature and how it works.
3. IMPROVEMENTS
   Explain what was improved and why.
4. BUG FIXES
   Explain the bugs fixed and their causes.
5. FILES MODIFIED
   List the important files created, modified, or removed.
6. TESTING AND VERIFICATION
   Explain exactly what you tested and the results.
7. GITHUB STATUS
   Provide the repository link, branch, commit hash, and confirmation
   of whether the changes were successfully pushed.
8. TESTING INSTRUCTIONS
   Explain how the owner can access and test the latest version.
9. REMAINING ISSUES
   List anything unfinished, unverified, or requiring attention.
10. NEXT RECOMMENDED STEP
   Identify the logical next development task without starting it
   automatically.
```

Do not give vague summaries. Give enough detail that ChatGPT can understand the exact state of development.

## 5. Always update the testable artifact

This is extremely important.

Whenever you finish a task, update the actual working application or project artifact so the owner can see and test the latest work. Depending on the project, this means:

- Update the live preview or development build.
- Generate a fresh testable build when appropriate.
- Update the preview deployment if one is being used.
- Make sure the artifact reflects the latest verified GitHub changes.
- Provide a direct link to the latest testable version.
- Explain whether it is a live preview, deployed application, or downloadable build.

Do not just tell the owner what you changed. They want to SEE the changes.

If you cannot update the live preview or generate a new artifact, explain exactly why and give the closest available testable alternative.

## 6. Keep ChatGPT and Claude in sync

Treat GitHub as the central source of truth for the project.

- Keep documentation understandable to both humans and AI assistants.
- Record development stages and completed tasks.
- Document important technical decisions.
- Record unfinished tasks and known bugs.
- Avoid undocumented changes.
- Make sure the repository reflects the actual current state of the application.

The owner should be able to give ChatGPT the repository link and have it understand the latest development progress.

## 7. Important rules

- Never skip verification to save time.
- Never fabricate test results.
- Never claim a feature is complete if it is only partially implemented.
- Never silently remove existing functionality.
- Never move to another development stage without establishing that the current stage is complete.
- Never forget the established project design direction.
- Never leave GitHub documentation outdated after completing a task.
- Never finish a task without providing an updated testable artifact or explaining why one cannot be provided.

## Final requirement

This workflow applies to EVERY future development task, no matter how small or large.

The job isn't simply to write code. The job is to deliver verified, documented, synchronized, and testable work.

A task is not considered complete until the code is verified, GitHub is updated, the development report is provided, and the latest testable artifact is made available.
