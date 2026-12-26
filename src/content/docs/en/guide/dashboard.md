# Dashboard

The dashboard shows how your learning is going. It has your totals, your next step, your activity, the words that need review, and some charts.

## What it does

- `Overview` shows four numbers: `Total words`, `Avg. mastery`, `Accuracy` and `Need review`.
- `Next action` shows how urgent your review is, with a badge: `HIGH PRIORITY`, `NEEDS ATTENTION` or `ALL GOOD`.
- The `Spaced repetition` and `Classic exam` cards give you a quick way to start a review or an exam.
- `Activity` is a calendar of your practice sessions for this calendar year.
- `Words to review` lists the words with the highest error rate.
- `Charts` shows `Mastery Progress`, `Answer Distribution`, `Mastery Distribution` and `Mastery by Subject`.

![Dashboard overview with the four totals, the Next action card and the Activity calendar.](/docs/guide/dashboard-1.png)

## How to use it

1. Open `Dashboard` from the main menu.
2. Read the badge on `Next action`. Start with the words that need review.
3. On the `Spaced repetition` card, click `Review now` or `Open trainers`. On the `Classic exam` card, click `Start exam`.
4. In `Words to review`, choose a language. Then click the button that starts with `Practice These`.

![The Top 10 Problematic Vocabs header with language tabs and the Practice These 10 Words button.](/docs/guide/dashboard-2.png)

## How the numbers are calculated

| Item | How it is calculated |
|---|---|
| `Total words` | All words in your folders. |
| `Avg. mastery` | The average Mastery Score of the words you have practised. Words you have not practised are not counted. |
| `Accuracy` | Your correct answers divided by all your answers, from the start. Only answers from `Multiple Choice`, `Fill in the Blank (Choice)` and `Fill in the Blank` count. Spaced repetition reviews and `Translation Audio` do not count. |
| `Need review` | The number of words with an error rate of 40% or more. |
| `Error rate` of a word | Its wrong answers divided by all its answers. It uses the same answers as `Accuracy`. A word with no answers has no error rate. |
| Change on `Overview` cards | Compares the number with 7 days ago. |

## Next action badge

| Badge | When it shows |
|---|---|
| `HIGH PRIORITY` | At least one word has an error rate of 60% or more. |
| `NEEDS ATTENTION` | No word has an error rate of 60% or more, but at least one word has an error rate from 40% to 59%. |
| `ALL GOOD` | No word has an error rate of 40% or more. |

## Words to review

- Lists only words with an error rate of 40% or more.
- Shows up to 10 words for each language.
- The highest error rate comes first. If two words have the same rate, the word with more wrong answers comes first.

## Mastery Distribution

- Counts only the words you have practised.
- Groups the scores like this:

| Group | Scores |
|---|---|
| `LOW` | 0 to 4 |
| `MID` | 5 to 6 |
| `HIGH` | 7 to 10 |

## Activity

- Each day shows how many practice sessions you had that day.
- The calendar also shows the total for the year.

## On a phone

- On screens narrower than 768 px, the top problem words are cards instead of a table. Each card shows the word, its meaning, the error rate and the status.
- The language tabs scroll sideways inside their own row. The page itself does not scroll sideways.

## Related pages

- [Classic trainer](/docs/guide/classic-trainer)
- [Spaced repetition](/docs/guide/spaced-repetition)
- [Vocab list](/docs/guide/vocab-list)
