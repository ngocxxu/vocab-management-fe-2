# Classic trainer

A Classic trainer is a timed test of the words you pick. It repeats on a reminder schedule. `Max passes` sets how many passes complete the test.

## What it does

- Sends reminders on the schedule you set.
- Shows `Exam Results` after each exam, with your score and your target.

![Create New Vocab Trainer dialog with Learning Mode set to Classic.](/docs/guide/classic-trainer-1.png)

## How to use it

1. Open `Vocab Trainer` from the menu and click `Create Trainer`.
2. Under `Learning Mode`, pick `Classic`. The mode is fixed after the trainer is created.
3. Type a `Trainer Name` and choose a `Question Type`.
4. Pick words from the list. They appear under `Selected Words`.
5. Under `Timed test`, set the `Time Limit`. Under `Reminder schedule`, set `Days between reminders` and `Max passes`.
6. Click `Create Trainer`. On a phone the form is full screen. `Cancel` is at the top left and `Create Trainer` at the top right. If you close it with unsaved changes, the app asks before it discards them.
7. When an exam is ready, click `Start exam` on the trainer.
8. Finish the exam and click `Submit Exam`. On a phone the exam is full screen. `Back` is at the top left. If you have answered a question, the app asks before you leave.
9. Read `Exam Results`. It shows your score, `PASSED` or `FAILED`, and your `Target`.
10. If you did not pass, click `Retry Exam`. The button is hidden when you pass. The exam screen then shows `Generating questions...` until the new questions are ready, and the exam starts. If it shows `Retry in` and seconds, wait for the countdown.

## On the exam screen

- `Mark unsure` flags a question you want to check later. Only you see the flag. It does not change your score or your result.
- `Question Navigator` lists every question. Click a number to go to it. Filter the list with `All`, `Unanswered` or `Unsure`. On a phone, open it with `View all` or the `n / total` button at the bottom.
- Multiple choice and Fill in the Blank (Choice): press `A` to `D` or `1` to `4` to pick an answer. Press `F` to mark the question unsure.
- Fill in the Blank: a label above the question shows the direction. `Word → Meaning` means the question asks for the translation of a word. `Meaning → Word` means it asks for the source word. When you create a Classic trainer, pick `Direction` in the form. The choice is saved to your Classic settings. Multiple choice, fill in the blank, fill-in-the-blank choice and flip card follow it. Translation audio does not use it. With `Mixed`, about half of the questions go each way, and the label changes from question to question.
- Flip Card: a card counts as answered after you flip it.

## Question types

- `Multiple Choice`, `Fill in the Blank (Choice)` and `Fill in the Blank`: each right answer adds 1 point to the word's Mastery Score. Each wrong answer takes away 1 point. The score stays between 0 and 10.
- `Translation Audio`: AI grades your recording. It does not count toward passes and does not change the Mastery Score.
- `Flip Card`: you only study the cards. Nothing is submitted, so it does not count toward passes and does not change the Mastery Score.

## Passes

- A pass is a counted exam with a score of 70% or more.
- `Max passes` is how many passes complete the trainer. The default is 6. You can set 3 to 20.
- When you reach `Max passes`, the trainer is complete. It is removed from your list, and you get a completion notice.

## When an exam counts

- With reminders off, at most one exam counts every 24 hours.
- With reminders on, the first exam counts. After that, an exam counts only when the reminder for your last counted exam has been sent, has failed for good, or has been cancelled.
- An exam does not count while a reminder email for this trainer is still waiting to be sent or is being sent.
- An exam that does not count still saves your score. It still changes the Mastery Score for the question types that change it. It does not add a pass, and it does not change your count of fails in a row.

## Reminder emails

- After a counted exam, the reminder email comes after the number of days you set in `Days between reminders`.
- If you do not take an exam after that reminder, you get up to 3 more emails, one day apart.
- If you take an exam after a reminder, the follow-up emails stop.

## Rules

- `Days between reminders` must be from 2 to 30 days.
- `Max passes` must be from 3 to 20. It cannot go below the passes you have already earned.
- A test holds at most 30 words. A new trainer with more than 30 words is split into several tests, named `Name (1/2)`, `Name (2/2)` and so on. The words are shared evenly.
- Editing a trainer to more than 30 words is refused. A trainer that already has more than 30 words can lose words, but it cannot gain more. To add more words, create a new trainer.
- After you submit a Classic test, its words are locked. The list shows as locked, and the server refuses any word change. To use other words, create a new test.
- You cannot change words while an AI job for the test is running. Wait for the job to end, then try again.
- Results can take a few moments. If grading fails, the result shows `Grading failed`. Click `Regrade`. The result shows how many regrades are left. If none are left, take the exam again to get a new result.
- `Translation Audio` needs a paid plan.
- After 3 counted exams in a row end with `FAILED`, with reminders on, the app asks `Keep reminders on?`. `Yes, keep reminders on` keeps reminders on and resets the count. `No, turn reminders off` turns them off.

## Related pages

- [Vocab list](/docs/guide/vocab-list)
- [Spaced repetition](/docs/guide/spaced-repetition)
- [Notifications](/docs/guide/notifications)
- [Dashboard](/docs/guide/dashboard)
