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

## Rules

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
