# Spaced repetition

A spaced repetition trainer gives short daily reviews. Each word comes back just before you would forget it.

## What it does

- Lets you learn in `Recognise`, `Recall` or `Random` directions. `Recognise` shows the word and asks for the meaning. `Recall` shows the meaning and asks for the word.
- Shows `Stats`, with `New`, `In review`, `Mastered`, `Leeches` and `Next 30 days`.

![Vocab Trainers list with spaced repetition trainers and their status.](/docs/guide/spaced-repetition-1.png)

## How to use it

1. Open `Vocab Trainer` from the menu and click `Create Trainer`.
2. Under `Learning Mode`, pick `Spaced repetition`. Then pick a `Question Type`.
3. Pick words, then choose `Directions to learn`.
4. Optional: set the `Deadline`. Under `Advanced`, change `Desired retention`, `New questions per day` or `Longest gap between reviews (days)`.
5. Click `Create Trainer`, then click `Start review` on the trainer.
6. For each card, rate how well you remembered it: `Again`, `Hard`, `Good` or `Easy`. For a typed answer, click `Check`. If you cannot remember, use `I don't know` or `Show answer`. Press Enter to continue.
7. At the end, `Session complete` shows `Your answers`. A retry round is practice only, so your schedule does not change.

## How the schedule works

- After each review, a card comes back at least 1 day later. There are no short learning steps.
- Each gap has a small random change. So cards do not all come back on the same day.
- If a normal gap would go past the `Deadline`, the app makes it shorter. The review then comes about 1 to 3 days before the deadline.

## What the stats mean

- `New`: a card you have not reviewed yet.
- `In review`: a card you have learned. It comes back on its schedule.
- `Mastered`: a card you know well. Its stability is at least 180 days. Stability is how long the app expects you to keep the card in memory. Also, in its last 3 reviews you did not press `Again` when the card was already known.
- `Leeches`: a card you forget again and again. It has 8 or more lapses. A lapse is when you press `Again` on a card you already knew.
- `Next 30 days`: a forecast of how many cards come back on each of the next 30 days.

`Mastered` here is about one card. It is not the same as the `Mastery Score` of a word on the vocab list.

## Deadlines and cycles

- The `Deadline` is the end of the day you choose, at 23:59:59 on your device. You can pick today. You cannot pick a past day.
- When the deadline passes, the cycle ends. Reviews stop, but your progress is kept.
- A trainer without a `Deadline` never ends.
- A cycle that has ended shows `Extend` and `New cycle`.
  - `Extend` opens the edit form, where you can move the `Deadline`.
  - `New cycle` creates a new trainer. It has the same words, directions and settings: `Desired retention`, `Longest gap between reviews (days)` and `New questions per day`. Give it a name and, if you want, a new deadline. Its cards start as `New`. The old trainer does not change.

## Rules

- `Question Type` is `Flip Card` or `Fill in the Blank`.
- `Random` cannot be combined with `Recognise` or `Recall`. Pick at least one direction.
- You cannot change directions after the trainer is created.
- `Desired retention` must be between 70% and 97%.
- Leave `New questions per day` empty for no limit. Otherwise, enter a whole number of 1 or more.
- `Longest gap between reviews (days)` must be from 1 to 36500 days.
- A `Deadline` cannot be in the past. When it passes, the cycle ends, but your progress is kept.
- Removing a word deletes its review schedule in that trainer. Its review history is kept. The app asks you to confirm with `Remove and update`.
- Your review day starts at 04:00 in the timezone you set under `Timezone` in `Profile`.

## Related pages

- [Vocab list](/docs/guide/vocab-list)
- [Classic trainer](/docs/guide/classic-trainer)
- [Profile](/docs/guide/profile)
