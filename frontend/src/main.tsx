import { Salary } from "./Salary";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

type Source = { url: string; title: string; text: string };
type Spec = {
  title: string;
  fields: string[];
  optional: string[];
  narrative: string;
  check: string;
  link: [string, string] | null;
  source: Source;
};
type Chat = {
  question: string;
  answer: string;
  sources: Source[];
  issue?: string;
  context?: string;
  sections?: { heading: string; text: string }[];
  mode: string;
};
type Review = {
  original_id: string;
  text: string;
  suggestion: string;
  issues: string[];
  words: number;
};
const token = (sessionStorage.nyaya ??= Array.from(
  crypto.getRandomValues(new Uint8Array(32)),
  (n) => n.toString(16).padStart(2, "0"),
).join(""));
async function api(path: string, data?: object) {
  const form = data instanceof FormData;
  const response = await fetch("/api/v1/" + path, {
    method: data ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + token,
      ...(form ? {} : { "Content-Type": "application/json" }),
    },
    body: form ? data : JSON.stringify(data),
  });
  if (!response.ok)
    throw Error(
      (await response.json().catch(() => ({}))).detail ||
        "Service unavailable. Please retry.",
    );
  return response.headers.has("content-disposition") ||
    path.endsWith("/download")
    ? response.blob()
    : response.json();
}
function Reference({ item }: { item: Source }) {
  return (
    <aside>
      <small>OFFICIAL REFERENCE</small>
      <p>{item.text}</p>
      <a href={item.url} target="_blank" rel="noreferrer">
        {item.title} ↗
      </a>
    </aside>
  );
}
function App() {
  const [tab, page] = useState(0),
    [specs, setSpecs] = useState<Record<string, Spec>>({}),
    [id, select] = useState("legal_notice");
  const [fields, fill] = useState<Record<string, string>>({}),
    [notes, note] = useState(""),
    [preview, edit] = useState(""),
    [review, setReview] = useState<Review>(),
    [copy, change] = useState(""),
    [ok, confirm] = useState(false);
  const [question, ask] = useState(""),
    [chats, history] = useState<Chat[]>([]),
    [consent, allow] = useState(false),
    [busy, wait] = useState(false),
    [msg, say] = useState("");
  const [hosted, setHosted] = useState(false);
  const [provider, setProvider] = useState<string | null>(null);
  const [suggestion, suggest] = useState("");
  const [approved, approve] = useState(false);
  const [wordStatus, report] = useState("");
  const spec = specs[id];
  function invalidate() {
    edit("");
    approve(false);
    suggest("");
    report("");
  }
  function updateField(k: string, v: string) {
    fill({ ...fields, [k]: v });
    invalidate();
  }
  const remaining = spec?.fields.filter((k) => !fields[k]?.trim()) ?? [];
  function refreshProvider() {
    api("provider")
      .then(({ provider: next }) => {
        if (next !== provider) {
          allow(false);
          setProvider(next);
        }
      })
      .catch(() => {
        allow(false);
        setProvider(null);
      });
  }
  useEffect(() => {
    window.addEventListener("focus", refreshProvider);
    return () => window.removeEventListener("focus", refreshProvider);
  }, [provider]);
  async function run(fn: () => Promise<void>) {
    wait(true);
    say("");
    try {
      await fn();
    } catch (e) {
      say(String(e));
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    void run(async () => {
      setSpecs(await api("documents/types"));
      const info = await api("provider");
      setProvider(info.provider);
      setHosted(!!info.hosted);
      history(
        info.hosted
          ? JSON.parse(sessionStorage.getItem("nyaya-history") || "[]")
          : await api("chat"),
      );
    });
  }, []);
  const permission = !provider ? (
    <p>Local mode · No external AI configured</p>
  ) : (
    <label className="check">
      <input
        type="checkbox"
        checked={consent}
        onChange={(e) => allow(e.target.checked)}
      />{" "}
      Allow sending fictional {tab === 0 ? "notes" : "questions"} to {provider}
    </label>
  );
  function exportsFor(upload: boolean) {
    return (
      <div className="flex flex-wrap gap-3">
        {["docx", "pdf"].map((format) => (
          <button
            key={format}
            disabled={busy || (upload ? !ok : !approved)}
            onClick={() =>
              run(async () => {
                const output = upload
                  ? await api("corrections", {
                      original_id: review?.original_id,
                      text: copy,
                      confirm: ok,
                      format,
                    })
                  : await api("documents/generate", {
                      type_id: id,
                      fields,
                      preview,
                      format,
                    });
                const blob =
                  output instanceof Blob
                    ? output
                    : await api("documents/" + output.id + "/download");
                const link = document.createElement("a");
                link.href = URL.createObjectURL(blob);
                link.download =
                  (upload ? "corrected" : id) + "-draft." + format;
                link.click();
                setTimeout(() => URL.revokeObjectURL(link.href), 5000);
                say("Draft exported. Review it with an advocate before use.");
              })
            }
          >
            Download {format.toUpperCase()} ↓
          </button>
        ))}
      </div>
    );
  }
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between gap-5 flex-wrap">
          <strong>
            <span>§</span> NyayaSetu <em>AI</em>
          </strong>
          <nav>
            {["Draft", "Review", "Ask"].map((v, i) => (
              <button
                key={v}
                disabled={busy}
                className={tab === i ? "active" : ""}
                onClick={() => {
                  page(i);
                  say("");
                  allow(false);
                }}
              >
                {v}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="wrap">
        <small>INDIA &nbsp; / &nbsp; LEGAL WORKSPACE</small>
        <h1>
          {
            ["Prepare a draft", "Review a document", "Ask a legal question"][
              tab
            ]
          }
        </h1>
        <p className="intro">
          Use fictional information only. Educational assistance only. Have a
          qualified advocate review any draft.
        </p>
        {msg && <div role="status">{msg}</div>}
        {busy && <p role="status">Working…</p>}
        <fieldset disabled={busy}>
          {tab === 0 && spec && (
            <div className="layout">
              <div>
                <section>
                  <label>
                    Document type
                    <select
                      value={id}
                      onChange={(e) => {
                        select(e.target.value);
                        fill({});
                        allow(false);
                        invalidate();
                        note("");
                        say("");
                      }}
                    >
                      {Object.entries(specs).map(([k, s]) => (
                        <option key={k} value={k}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <details>
                    <summary>Collect details from notes</summary>
                    <textarea
                      placeholder="Paste fictional notes"
                      maxLength={4000}
                      value={notes}
                      onChange={(e) => note(e.target.value)}
                    />
                    {permission}
                    <button
                      onClick={() =>
                        run(async () => {
                          const r = await api("documents/intake", {
                            type_id: id,
                            notes,
                            consent,
                          });
                          fill({
                            ...r.fields,
                            ...Object.fromEntries(
                              Object.entries(fields).filter(([, v]) =>
                                v.trim(),
                              ),
                            ),
                          });
                          invalidate();
                          const missing = spec.fields.filter(
                            (k) => !(fields[k] || r.fields[k]),
                          );
                          say(
                            (r.mode === "guided"
                              ? "Manual intake. "
                              : "Review the extracted values. ") +
                              (missing.length
                                ? "Please provide " + missing.join(", ")
                                : "All fields filled."),
                          );
                        })
                      }
                    >
                      Suggest fields
                    </button>
                  </details>
                  <div className="progressLine">
                    <small>Required details</small>
                    <span>
                      {spec.fields.length - remaining.length} /{" "}
                      {spec.fields.length}
                    </span>
                  </div>
                  <progress
                    max={spec.fields.length}
                    value={spec.fields.length - remaining.length}
                  />
                  <p>
                    {remaining.length
                      ? "Next: " + remaining[0]
                      : "All required fields complete."}
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void run(async () => {
                        approve(false);
                        edit(
                          (
                            await api("documents/generate", {
                              type_id: id,
                              fields,
                            })
                          ).text,
                        );
                        setTimeout(
                          () =>
                            document
                              .getElementById("preview")
                              ?.scrollIntoView({ block: "nearest" }),
                          0,
                        );
                      });
                    }}
                  >
                    {spec.fields.map((k, i) => {
                      const props = {
                        required: true,
                        maxLength: 4000,
                        value: fields[k] || "",
                        onChange: (
                          e: React.ChangeEvent<
                            HTMLInputElement | HTMLTextAreaElement
                          >,
                        ) => {
                          fill({ ...fields, [k]: e.target.value });
                          invalidate();
                        },
                      };
                      return (
                        <div key={k}>
                          {id === "salary_notice" &&
                            k === "Amount outstanding" && (
                              <Salary
                                apply={(total, breakdown) => {
                                  fill({
                                    ...fields,
                                    "Amount outstanding": total,
                                    "Month-wise salary breakdown": breakdown,
                                  });
                                  invalidate();
                                }}
                              />
                            )}
                          <label>
                            {k}
                            {i < 3 ? (
                              <input {...props} />
                            ) : (
                              <textarea {...props} />
                            )}
                          </label>
                          {k === spec.narrative && (
                            <>
                              {["affidavit", "rti_application"].includes(
                                id,
                              ) && (
                                <p>
                                  Enter one item per line. Numbering is added
                                  automatically.
                                </p>
                              )}
                              {provider === "Gemini" && (
                                <details className="wording">
                                  <summary>Improve wording with Gemini</summary>
                                  <p>
                                    Send only the fictional “{k}” passage and
                                    public context for one suggestion. This uses
                                    your existing Gemini quota. Check every fact
                                    before accepting.
                                  </p>
                                  <button
                                    type="button"
                                    disabled={!fields[k]?.trim()}
                                    onClick={() =>
                                      run(async () => {
                                        suggest("");
                                        report("");
                                        try {
                                          const r = await api(
                                            "documents/wording",
                                            {
                                              type_id: id,
                                              text: fields[k],
                                              consent: true,
                                            },
                                          );
                                          suggest(r.suggestion);
                                        } catch (e) {
                                          report(String(e));
                                        }
                                      })
                                    }
                                  >
                                    Send passage to Gemini
                                  </button>
                                  {wordStatus && (
                                    <p role="alert">{wordStatus}</p>
                                  )}
                                  {suggestion && (
                                    <>
                                      <h3>Proposed wording</h3>
                                      <pre>{suggestion}</pre>
                                      <div className="flex flex-wrap gap-2">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            updateField(k, suggestion)
                                          }
                                        >
                                          Accept wording
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => suggest("")}
                                        >
                                          Keep original
                                        </button>
                                      </div>
                                    </>
                                  )}
                                </details>
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                    <details>
                      <summary>
                        Supporting details and enclosures · optional
                      </summary>
                      {spec.optional.map((k) => (
                        <label key={k}>
                          {k}
                          <textarea
                            maxLength={4000}
                            placeholder={
                              k === "Enclosures"
                                ? "One document title per line"
                                : undefined
                            }
                            value={fields[k] || ""}
                            onChange={(e) => updateField(k, e.target.value)}
                          />
                        </label>
                      ))}
                    </details>
                    <button>Prepare preview →</button>
                  </form>
                </section>
              </div>
              <div>
                <section id="preview" className="paper">
                  <small>DRAFT &nbsp; / &nbsp; EDITABLE PREVIEW</small>
                  <h2>{spec.title}</h2>
                  {preview ? (
                    <>
                      <textarea
                        className="long"
                        aria-label="Draft preview"
                        value={preview}
                        onChange={(e) => {
                          edit(e.target.value);
                          approve(false);
                        }}
                      />
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={approved}
                          onChange={(e) => approve(e.target.checked)}
                        />
                        I reviewed the facts and wording for this draft.
                      </label>
                      {exportsFor(false)}
                      <p>Use DOCX for Indian scripts. PDF prints ₹ as INR.</p>
                    </>
                  ) : (
                    <p>
                      Complete the required fields and select Prepare preview.
                      You can then edit the wording and export a draft.
                    </p>
                  )}
                </section>
                <aside>
                  <small>Before you sign or submit</small>
                  <p>{spec.check}</p>
                  {spec.link && (
                    <a href={spec.link[1]} target="_blank" rel="noreferrer">
                      {spec.link[0]} ↗
                    </a>
                  )}
                </aside>
                <Reference item={spec.source} />
              </div>
            </div>
          )}
          {tab === 1 && (
            <div className="layout">
              <section>
                <h2>Check a PDF or DOCX</h2>
                <p>
                  Use one of the six supported drafts. Up to {hosted ? 4 : 5}{" "}
                  MB. Text only, without scans or passwords. Export creates a
                  new copy with simplified formatting.
                </p>
                <label>
                  Document type
                  <select
                    value={id}
                    onChange={(e) => {
                      select(e.target.value);
                      setReview(undefined);
                      confirm(false);
                      fill({});
                      allow(false);
                      invalidate();
                      note("");
                    }}
                  >
                    {Object.entries(specs).map(([k, s]) => (
                      <option key={k} value={k}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </label>
                {spec && <Reference item={spec.source} />}
                <label>
                  Choose document
                  <input
                    key={id}
                    type="file"
                    accept=".docx,.pdf"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      if (hosted && f.size > 4000000) {
                        setReview(undefined);
                        say("Choose a file up to 4 MB.");
                        return;
                      }
                      const data = new FormData();
                      data.set("file", f);
                      setReview(undefined);
                      confirm(false);
                      void run(async () => {
                        const result = await api(
                          "analysis?type_id=" + id,
                          data,
                        );
                        setReview(result);
                        change(result.suggestion);
                      });
                    }}
                  />
                </label>
                {review && (
                  <>
                    <small>{review.words} WORDS · ORIGINAL TEXT</small>
                    <pre>{review.text}</pre>
                  </>
                )}
              </section>
              <section>
                <h2>Suggested corrections</h2>
                <p>
                  Checks for repeated words, extra spaces, missing dates,
                  signature cues and placeholders.
                </p>
                {review && (
                  <>
                    {review.issues.map((i) => (
                      <p key={i}>• {i}</p>
                    ))}
                    <textarea
                      aria-label="Corrected text"
                      className="long"
                      value={copy}
                      onChange={(e) => {
                        change(e.target.value);
                        confirm(false);
                      }}
                    />
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={ok}
                        onChange={(e) => confirm(e.target.checked)}
                      />{" "}
                      I have reviewed and approve these changes.
                    </label>
                    {exportsFor(true)}
                  </>
                )}
              </section>
            </div>
          )}
          {tab === 2 && (
            <div className="layout">
              <section>
                <h2>Understand your options</h2>
                <p>
                  Describe one fictional dispute. Include the state, key dates
                  and what outcome you want. Leave out names and account
                  numbers.
                </p>
                <details>
                  <summary>Try a sample question</summary>
                  {[
                    "An online seller refused a refund for a defective phone I bought for personal use. What rules apply?",
                    "My employer in Delhi has withheld two months of salary. How can I claim it?",
                    "My central RTI request received no reply after 40 days. Can I appeal?",
                    "The police refused to register my FIR. What can I do next?",
                    "My cheque bounced. When should I send a demand notice?",
                    "Who can attest my affidavit?",
                    "Who qualifies for free legal aid?",
                  ].map((q) => (
                    <button
                      key={q}
                      type="button"
                      className="sample"
                      onClick={() => ask(q)}
                    >
                      {q}
                    </button>
                  ))}
                </details>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void run(async () => {
                      const r = await api("chat", {
                        question,
                        consent,
                        previous: hosted ? chats.at(-1)?.question : undefined,
                      });
                      const updated = [...chats, { question, ...r }].slice(-20);
                      history(updated);
                      if (hosted)
                        sessionStorage.setItem(
                          "nyaya-history",
                          JSON.stringify(updated),
                        );
                      ask("");
                    });
                  }}
                >
                  <label>
                    Your question
                    <textarea
                      required
                      maxLength={1500}
                      placeholder="How can I contact the NALSA helpline?"
                      value={question}
                      onChange={(e) => ask(e.target.value)}
                    />
                  </label>
                  {permission}
                  <p className="hint">
                    Section references come from a limited Indian law library.
                    Optional AI can explain your facts. Verify local rules and
                    deadlines with an advocate.
                  </p>
                  <button>Ask a question →</button>
                </form>
              </section>
              <div>
                {[...chats].reverse().map((c, i) => (
                  <section key={i}>
                    <small>{c.mode}</small>
                    <h2>{c.issue || c.question}</h2>
                    {c.issue && <p className="question">{c.question}</p>}
                    {c.context && <p>{c.context}</p>}
                    {c.sections ? (
                      c.sections.map((part) => (
                        <div key={part.heading} className="analysis">
                          <h3>{part.heading}</h3>
                          {part.heading === "Relevant provisions" ? (
                            c.sources.map((source, n) => (
                              <div className="authority" key={source.title}>
                                <a
                                  href={source.url}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  [{n + 1}] {source.title} ↗
                                </a>
                                <p>{source.text}</p>
                              </div>
                            ))
                          ) : (
                            <p>{part.text}</p>
                          )}
                        </div>
                      ))
                    ) : (
                      <>
                        <pre>{c.answer}</pre>
                        {c.sources.map((s) => (
                          <p key={s.title}>
                            <a href={s.url} target="_blank" rel="noreferrer">
                              {s.title} ↗
                            </a>
                          </p>
                        ))}
                      </>
                    )}
                    {c.sections && (
                      <p className="hint">
                        Educational information only. A qualified advocate
                        should check how the law applies to your circumstances.
                      </p>
                    )}
                  </section>
                ))}
              </div>
            </div>
          )}
        </fieldset>
        <footer>
          {hosted
            ? "Chat history stays in this tab. Downloads are returned directly. Keep your original files."
            : "Session access lasts for this tab. Files and chat records remain on the server."}
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
