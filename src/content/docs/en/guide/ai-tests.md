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

After you click `Submit Exam` on a fill-in-the-blank test, or `Submit Audio` on a translation-audio test, the app grades your answers with AI.

In a translation-audio test you record the whole dialogue as one continuous audio. Press `Pause` between lines if you need a moment. The exam timer keeps running during a pause. Turn `Hints` on to underline the target phrases in the script, if the test shows them.

The app takes you back to the trainer list. The row then shows one of these:

| Row shows | What it means | What to do |
|---|---|---|
| `Grading…` | Your answers are being graded. | Nothing to do. |
| `View results` | Grading is done. | Click it to read your results at any time. |
| `Grading failed` | Grading did not finish. | Click `Retry grading`. You can retry up to 2 times. |

Multiple choice and fill-in-the-blank (choice) are scored right away. They do not wait in a queue.

## Translation audio test

In a translation-audio test, you translate a Vietnamese dialogue into English and speak your answers. You record all lines as one continuous audio.

### What you see

- **Header:** the test name, the direction `Vietnamese → English`, and the time left. On a phone, the top bar shows `Back`, the test name and the time left instead.
- **Source word:** the English words you should use, shown as chips. Tapping a chip does nothing.
- **Hints:** a button that turns the underlines on or off. Hints start off. They only mark phrases in the dialogue. They do not change your recording or your grade.
- **Dialogue script:** every line, with its speaker (A or B) and line number.
- **Status line:** under the header, it shows what the recorder is doing.
- **Footer:** the recorder buttons and the recording time.

### Recording states

| State | Status line | Footer buttons | Submit Audio |
|---|---|---|---|
| Ready | `Ready to record` | Test mic, Pause (off), Start Recording | Hidden |
| Recording | `Recording 1 continuous audio...` | Pause, Stop & Finish | Hidden |
| Paused | `Paused at 0:17` | Resume, Stop & Finish | Hidden |
| Recorded | `Recorded (0:05) · Ready to submit` | Play, Re-record All, Submit Audio | Shown |

### How to take the test

1. Click `Test mic` if you want to check your microphone first.
2. Click `Start Recording`. Translate all lines in one pass, from the first line to the last.
3. Click `Pause` if you need a moment. Click `Resume` to continue the same recording. The exam timer keeps running during a pause.
4. Click `Stop & Finish` when you are done. The recording is saved, and `Play`, `Re-record All` and `Submit Audio` appear.
5. Click `Play` to listen to your recording.
6. Click `Submit Audio` to send your recording for grading. Grading then works as described above.

### Re-recording

Click `Re-record All` to delete the saved recording and start again from the first line. The old recording is removed. The test keeps only one recording.

### Recordings that are not saved

If a recording is shorter than 1 second, or has no sound, the app does not save it. It shows a message, and you go back to the ready state. Record again.

### Leaving the page

On a phone, `Back` asks you to confirm when you have a saved recording. If you leave, the recording is lost.

## Tips

- Waiting is normal when many people create tests at the same time.
- Cancel a test you no longer need, so it does not use AI time.
