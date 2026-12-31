# Spaced repetition

A spaced repetition trainer gives short daily reviews. Each word comes back just before you would forget it.

## What it does

- Lets you learn in one of three directions: `Source to target`, `Target to source` or `Mixed`. `Source to target` shows the source word and asks for the target word. `Target to source` shows the target word and asks for the source word. `Mixed` asks each word in one random direction. Turn on `Separate cards for each direction` to get one card per direction for each word, each with its own schedule.
- Shows `Stats`, with `New`, `In review`, `Mastered`, `Leeches` and `Next 30 days`.

![Vocab Trainers list with spaced repetition trainers and their status.](/docs/guide/spaced-repetition-1.png)

## How to use it

1. Open `Vocab Trainer` from the menu and click `Create Trainer`.
2. Under `Learning Mode`, pick `Spaced repetition`. Then pick a `Question Type`.
3. Pick words, then choose `Direction`.
4. Optional: set the `Deadline`. Under `Advanced`, change `Desired retention`, `New questions per day` or `Longest gap between reviews (days)`.
5. Click `Create Trainer`, then click `Start review` on the trainer. On a phone the form is full screen with `Cancel` at the top left and `Create Trainer` at the top right. If you close it with unsaved changes, the app asks before it discards them.
6. For each card, rate how well you remembered it: `Again`, `Hard`, `Good` or `Easy`. For a typed answer, click `Check`. If you cannot remember, use `I don't know` or `Show answer`. Press Enter to continue.
7. At the end, `Session complete` shows `Your answers`. A retry round is practice only, so your schedule does not change.

## How the schedule works

- After each review, a card comes back at least 1 day later. There are no short learning steps.
- Each gap has a small random change. So cards do not all come back on the same day.
- If a normal gap would go past the `Deadline`, the app makes it shorter. The review then comes about 1 to 3 days before the deadline.

## The FSRS method

The schedule uses FSRS. FSRS means Free Spaced Repetition Scheduler. It is a free, open-source method. It decides when each card comes back. It uses a model of memory with three numbers for each card:

| Number | Meaning |
|---|---|
| `Difficulty` | How hard the card is for you, from 1 (easy) to 10 (hard). |
| `Stability` | How strong the memory is. It is the number of days until your chance of recall drops to 90%. A higher stability means a longer gap. |
| `Retrievability` | Your chance to recall the card right now, from 0% to 100%. |

Each time you rate a card:

- `Again` makes the memory weaker. `Hard`, `Good` and `Easy` make it stronger. `Easy` makes stability grow the most.
- The app picks the next gap so that your chance of recall on that day is close to your `Desired retention`. The default is 90%.

Settings in this app:

- `Desired retention`: the target chance that you remember the card when it comes back. A higher value means more reviews. A lower value means fewer reviews but more forgetting. The range is 70% to 97%.
- `Longest gap between reviews (days)`: the longest gap the app may set. The maximum is 36500 days.
- No learning steps: every rating, even `Again`, sets a gap of at least 1 day.
- Each gap has a small random change, called "fuzz". It spreads the reviews over the days.

Limits to know:

- The app uses the default weights of the FSRS library. It does not learn these numbers from your own reviews. So the schedule is a good estimate for most learners, but not an exact fit to your memory.
- The `Deadline` rule is not part of FSRS. The app adds it.
- `Mastered` and `Leeches` are also the app's own rules, not parts of FSRS.

## What the stats mean

| Stat | Meaning |
|---|---|
| `New` | A card you have not reviewed yet. |
| `In review` | A card you have learned. It comes back on its schedule. |
| `Mastered` | A card you know well. Its stability is at least 180 days. Stability is how long the app expects you to keep the card in memory. Also, in its last 3 reviews you did not press `Again` when the card was already known. |
| `Leeches` | A card you forget again and again. It has 8 or more lapses. A lapse is when you press `Again` on a card you already knew. |
| `Next 30 days` | A forecast of how many cards come back on each of the next 30 days. |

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
- `Separate cards for each direction` only shows for `Mixed`. Off: one card per word, in a random direction. On: two cards per word. The directions cannot be changed after the trainer is created.
- You cannot change directions after the trainer is created.
- A trainer holds at most 30 words. A new trainer with more than 30 words is split into several trainers, named `Name (1/2)`, `Name (2/2)` and so on. Editing a trainer to more than 30 words is refused. Changing words clears its saved questions.
- `Desired retention` must be between 70% and 97%.
- Leave `New questions per day` empty for no limit. Otherwise, enter a whole number of 1 or more.
- `Longest gap between reviews (days)` must be from 1 to 36500 days.
- A `Deadline` cannot be in the past. When it passes, the cycle ends, but your progress is kept.
- Removing a word deletes its review schedule in that trainer. Its review history is kept. The app asks you to confirm with `Remove and update`.
- Your review day starts at 04:00 in the timezone you set under `Timezone` in `Profile`.

## Sources

- FSRS algorithm wiki, with the formulas and papers: [The Algorithm](https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm)
- FSRS project, MIT license: [free-spaced-repetition-scheduler](https://github.com/open-spaced-repetition/free-spaced-repetition-scheduler)
- ts-fsrs, the TypeScript library the app uses, MIT license: [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) and its [model guide](https://open-spaced-repetition.github.io/ts-fsrs/guide/model/)
- Paper: Ye, Su and Cao, "A Stochastic Shortest Path Algorithm for Optimizing Spaced Repetition Scheduling", ACM SIGKDD 2022. Link from the FSRS wiki: [MaiMemo papers](http://www.maimemo.com/paper/)
- Paper: "Optimizing Spaced Repetition Schedule by Capturing the Dynamics of Memory", IEEE TKDE 2023. Listed in the [FSRS wiki](https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm)

## Related pages

- [Vocab list](/docs/guide/vocab-list)
- [Classic trainer](/docs/guide/classic-trainer)
- [Profile](/docs/guide/profile)
