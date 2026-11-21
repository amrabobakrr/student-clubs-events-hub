# Task C1 — Legacy invoice code smells

| Smell | Where in `legacy_invoice.py` | Principle or quality affected |
|---|---|---|
| Long `if`/`elif` chain on customer kind | The per-course loop and the international-fee block | Open/Closed Principle: adding a customer kind requires editing existing decision logic. |
| Magic numbers for rates, discount, and service fee | `1200`, `0.5`, `2000`, and `5000` in `make_invoice` | Readability and changeability: business values have no names or single source of truth. |
| One function calculates, formats, writes, prints, and returns | Entire `make_invoice` function | Single Responsibility Principle: unrelated changes to pricing, presentation, and persistence affect one function. |
| File is opened and closed manually | `open`, `write`, and `close` near the end | Resource safety: an exception before `close()` can leave the file open; a context manager is safer. |
| Calculation depends directly on the filesystem and console | File creation and `print(text)` inside `make_invoice` | Dependency Inversion Principle and testability: callers cannot supply an output boundary, so tests need filesystem/console side effects. |
| The loop recalculates a fee for each course even though only total hours matter | Loop over `student.courses` | Simplicity: aggregate hours once and apply one policy to the total. |
