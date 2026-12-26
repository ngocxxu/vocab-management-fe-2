# Creating and grading tests

Some tests are built or graded by AI. This page explains what you see while the AI works.

## Creating a test

When you click `Start Exam` on a trainer that has no questions yet, or that you have already submitted, the app builds the questions with AI. You stay on the trainer list. You do not wait on the exam page.

The Status column shows one of these:

| Status | Meaning |
|---|---|
| `Queued · about 4 min` | Your test is waiting for its turn. The time is an estimate. |
| `Creating…` | The AI has started. |
| `Generating N%` | N is the share of AI batches done, sent by the server. For example, 2 of 5 batches gives 40%. |
| `Ready` | Click `Start Exam` to take the test. |
| `Failed` | Creating did not finish. Click `Retry`. |
| `Stopping…` | You cancelled a running test. The AI work is stopping. Wait. The row changes when it has stopped. |

## Questions after a submit

After you submit a test, its saved questions are used up. The next time you open the test, the app builds new questions with AI, once. After that, `Start Exam` uses the saved questions until you submit again.

## Changing words

When you change the words of a test, its saved questions are cleared. The next time you open the test, the app builds new questions with AI.

## Waiting for your turn

- You can have one test running at a time.
- If you start more tests, the next ones show `Queued`.
- Tests from all users take turns. One user cannot block everyone else.
- The time on a `Queued` row is an estimate. It can go up or down.

## Cancel

Click `Cancel` on a row that is `Queued` or `Generating`. A queued test stops at once. A running test shows `Stopping…` until the AI work has fully stopped, so it does not use more tokens. Nothing is saved. Once the row is no longer `Stopping…`, you can create the test again or click `Start Exam`. If you try to start the exam while it is still stopping, you see a message to wait.

While a test is `Queued`, `Creating`, `Generating` or `Stopping…`, its `Edit` action is off. Edit it again after the AI work has finished.

## Grading

After you click `Submit Exam` on a fill-in-the-blank or translation-audio test, the app grades your answers with AI.

The app takes you back to the trainer list. The row then shows one of these:

| Row shows | What it means | What to do |
|---|---|---|
| `Grading…` | Your answers are being graded. | Nothing to do. |
| `View results` | Grading is done. | Click it to read your results at any time. |
| `Grading failed` | Grading did not finish. | Click `Retry grading`. You can retry up to 2 times. |

Multiple choice and fill-in-the-blank (choice) are scored right away. They do not wait in a queue.

## Tips

- Waiting is normal when many people create tests at the same time.
- Cancel a test you no longer need, so it does not use AI time.
