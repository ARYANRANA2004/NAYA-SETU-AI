# Development notes

- The app factory takes Settings so tests can use temporary storage and disabled external integrations.
- Pydantic checks request shapes. The registry enforces exactly six field sets. Neither step establishes legal accuracy.
- A template controls wording. A prompt guides an external model. The server checks proposed fields against the original notes.
- Retrieval ranks passages. The browser links to their source. A relevance score is not legal verification.
- Exporting creates a new file with a random name. Access checks bind it to the session that created it.

Server-side template composition separates user facts from AI suggestions. Treat generated prose as untrusted even when JSON validation succeeds. Integer paise prevent floating-point subtraction errors in the monthly calculator.

The Ask feature separates the rule from its application. A reference can support a rule even when the facts are insufficient to determine whether the rule applies.
