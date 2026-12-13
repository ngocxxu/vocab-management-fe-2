# Vocab Intelligence

Terms for the vocab practice part of this app. Use these words in code, tickets and UI copy.

## Language

**Vocab Trainer**:
A saved practice set: a chosen list of vocab words plus its settings, such as mode, reminders and deadline. It runs in Classic or FSRS mode.
_Avoid_: test

**Exam**:
One submitted run of a Vocab Trainer's questions. The submit produces results that the user can read. FSRS trainers also have a separate review flow.

**Vocab Selection**:
The step in the create and edit dialog where the user picks the vocab words for a Vocab Trainer.

**Classic**:
A Vocab Trainer mode: a timed test of the words the user picks, taken again on a reminder schedule.

**Spaced repetition**:
A Vocab Trainer review mode, also called SRS or FSRS. Short daily reviews; each word returns just before the user would forget it. Reviews are separate from Exams.

**Exam reminder**:
A notification that a Classic Exam is due. It stays open until the user passes that Exam, turns reminders off, or the trainer is completed or deleted.

# Glossary

Domain terms used in code, tests and issues.

## Subject

A user's own topic label on a word meaning. The backend refuses to delete a Subject while a word still uses it (HTTP 409), and the UI then shows the conflict dialog.

## Vocab list

**Feed**:
The card for one vocab word. It shows its Text Source, its translations with explanations and examples, its related words, and its actions.
_Avoid_: Card, Feed view

**Text Source**:
The source-language text of a vocab word.
_Avoid_: Source text

## Docs

**Guide**:
Public pages that tell a user what each screen does and how to use it, including its business rules.
_Avoid_: Help, Manual

**Architecture**:
Public pages that tell a developer or interviewer how the project is built and deployed.
_Avoid_: Docs (that names the whole area, Guide and Architecture together)
