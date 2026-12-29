# Creating and grading tests

Some tests are built or graded by AI. This page explains what you see while the AI works.

## Creating a test

When you click `Start exam` or `Create test` on a trainer that has no usable questions, the app builds the questions. You stay on the trainer list. You do not wait on the exam page. Flip card and fill in the blank build their questions at once. Other types use AI.

The Status column shows one of these:

| Status | Meaning |
|---|---|
| `Queued · about 4 min` | Your test is waiting for its turn. The time is an estimate. |
| `Creating…` | The AI has started. |
| `Generating N%` | N is the share of AI batches done, sent by the server. For example, 2 of 5 batches gives 40%. |
| `Ready` | Click `Start exam` to take the test. |
| `Failed` | Creating did not finish. Click `Retry`. |
| `Stopping…` | You cancelled a running test. The AI work is stopping. Wait. The row changes when it has stopped. |

## Questions after a submit

After you submit a test, its saved questions are used up. The next time you start the test, the app builds new questions, once. After that, `Start exam` uses the saved questions until you submit again.

## Changing words

When you change the words of a test, its saved questions are cleared. The next time you start the test, the app builds new questions.

## Waiting for your turn

- You can have one test running at a time.
- If you start more tests, the next ones show `Queued`.
- Tests from all users take turns. One user cannot block everyone else.
- The time on a `Queued` row is an estimate. It can go up or down.

## Cancel

Click `Cancel` on a row that is `Queued` or `Generating`. A queued test stops at once. A running test shows `Stopping…` until the AI work has fully stopped, so it does not use more tokens. Nothing is saved. Once the row is no longer `Stopping…`, you can create the test again or click `Start exam`. If you try to start the exam while it is still stopping, you see a message to wait.

While a test is `Queued`, `Creating`, `Generating` or `Stopping…`, its `Edit` action is off. Edit it again after the AI work has finished.

## Grading

After you click `Submit Exam` on a fill-in-the-blank test, or `Submit Audio` on a translation-audio test, the app grades your answers with AI.

In a translation-audio test you record the whole dialogue as one continuous audio. Press `Pause` between lines if you need a moment. The exam timer keeps running during a pause. Turn `Hints` on to underline the target phrases in the script, if the test shows them.

The app keeps you on the result page. It shows that grading is in progress, with a `Leave page` button. You can press `Leave page` at any time. Grading keeps running on the server, and the trainer list shows its progress. A short notice says grading has started. On a phone it shows at the top of the screen. On a computer it shows in the bottom-right corner, for about 8 seconds. The trainer list then shows one of these:

| Row shows | What it means | What to do |
|---|---|---|
| `Grading…` or `Grading 40%` | Your answers are being graded. The percent shows for fill in the blank, once the server reports progress. | Nothing to do. |
| `Passed n/max` or `Failed` | Grading is done. The Status column shows the normal pass or fail badge. | Open the result to see your score (see below). |
| `Grading failed` | Grading did not finish. | Click `Retry grading`. You can retry up to 2 times. |

While a job runs, the main button in the row shows the same text as the Status column, for example `Grading…`. Edit, Delete, `View result` and `Start exam` are off until the job ends.

Until you open the result once, the main button in the row is `View result`. The ⋮ menu has `Start exam`, which starts the test again. After you open the result, the main button is `Start exam`. For translation audio, it is `Create test` when the test has no saved questions. The ⋮ menu then has `View result`, so you can open the result again. There is no `Take again` button.

This is saved on your account, so every device shows the same. The row shows `View result` until you open the result once, on any device.

Multiple choice and fill-in-the-blank (choice) are scored right away. They do not wait in a queue.

## Translation audio test

In a translation-audio test, you translate a Vietnamese dialogue into English and speak your answers. You record all lines as one continuous audio.

### What you see

- **Header:** the test name and the time left. On a phone, the top bar shows `Back`, the test name and the time left instead.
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
