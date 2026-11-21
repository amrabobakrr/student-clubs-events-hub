# Lab 6 — TDD, BDD, and Refactoring

This folder contains the written evidence for Lab 6. Runnable code is in `../../lab6/`.

## Evidence

- `tdd-cycles.md` records the five registration Red → Green → Refactor cycles and their commits.
- `coverage-answer.md` contains the Task A1 one-sentence answer.
- `coverage-report.png` is the generated 100% statement coverage report.
- `behave-output.txt` is the passing BDD run, including the drop scenario.
- `smells.md` is the completed Task C1 smells table.
- `team-story.feature` contains three Gherkin scenarios for HUB-06, including a refused case.

## Reproduce the checks

From `lab6/`, install `pytest`, `pytest-cov`, and `behave`, then run:

```powershell
python -m pytest -q
python -m pytest --cov=registration --cov-report=term-missing --cov-report=html
python -m behave
```
