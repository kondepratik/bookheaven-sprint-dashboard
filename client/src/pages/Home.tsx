/**
 * Daylight Card Catalogue — an open planning folio with a horizontal chapter strip.
 * Paper-cream surfaces, Library Blue navigation, and coloured accession stamps replace the former dark sidebar dashboard.
 */
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Columns3,
  Filter,
  ListChecks,
  Menu,
  MoveRight,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Target,
  Users,
  X,
  Zap,
} from "lucide-react";

type View = "overview" | "backlog" | "board" | "scrum" | "review" | "retro";
type Status = "Backlog" | "To do" | "In progress" | "Done";
type Priority = "Must have" | "Should have" | "Could have" | "Won't have";
type Story = { id: string; title: string; description: string; priority: Priority; points: number; owner: string; status: Status; sprint: 1 | 2 | 0; };
type ScrumEntry = { initials: string; name: string; role: string; yesterday: string; today: string; blocker: string; };

const navItems: { id: View; chapter: string; label: string; short: string; icon: LucideIcon }[] = [
  { id: "overview", chapter: "01", label: "Sprint Readout", short: "Readout", icon: BookOpen },
  { id: "backlog", chapter: "02", label: "Product Stack", short: "Stack", icon: ClipboardList },
  { id: "board", chapter: "03", label: "Workboard", short: "Workboard", icon: Columns3 },
  { id: "scrum", chapter: "04", label: "Daily Huddle", short: "Huddle", icon: Users },
  { id: "review", chapter: "05", label: "Proof Sheet", short: "Proof", icon: ListChecks },
  { id: "retro", chapter: "06", label: "Field Notes", short: "Notes", icon: RefreshCw },
];

const initialStories: Story[] = [
  { id: "PB-01", title: "Create a customer account", description: "Register with email and password to begin a BookHeaven journey.", priority: "Must have", points: 5, owner: "Member 3", status: "Done", sprint: 1 },
  { id: "PB-02", title: "Sign in securely", description: "Access an account and future order history with a protected login.", priority: "Must have", points: 3, owner: "Member 5", status: "Done", sprint: 1 },
  { id: "PB-03", title: "Browse by category", description: "Discover books through clear categories and an approachable catalogue.", priority: "Must have", points: 5, owner: "Member 3", status: "In progress", sprint: 1 },
  { id: "PB-04", title: "Search the catalogue", description: "Find a book quickly by title or author.", priority: "Must have", points: 5, owner: "Member 4", status: "To do", sprint: 1 },
  { id: "PB-05", title: "Inspect book details", description: "Review description, author, price, category, and availability before buying.", priority: "Must have", points: 5, owner: "Member 4", status: "In progress", sprint: 1 },
  { id: "PB-06", title: "Build the shopping cart", description: "Let readers collect books before they are ready to purchase.", priority: "Must have", points: 5, owner: "Member 4", status: "Backlog", sprint: 2 },
  { id: "PB-07", title: "Place an order", description: "Provide an online order flow for selected books.", priority: "Must have", points: 8, owner: "Member 6", status: "Backlog", sprint: 2 },
  { id: "PB-08", title: "Refine catalogue filters", description: "Narrow choices by category, price, author, and rating.", priority: "Should have", points: 5, owner: "Member 3", status: "Backlog", sprint: 0 },
  { id: "PB-09", title: "Plan ratings and reviews", description: "Prepare a later decision-support experience for readers.", priority: "Should have", points: 5, owner: "Member 6", status: "Backlog", sprint: 0 },
  { id: "PB-10", title: "Save a personal wishlist", description: "Allow readers to keep a title for a future visit.", priority: "Could have", points: 3, owner: "Member 4", status: "Backlog", sprint: 0 },
  { id: "PB-11", title: "Curate the book catalogue", description: "Give admins a focused way to add, update, and remove book information.", priority: "Should have", points: 5, owner: "Member 6", status: "Backlog", sprint: 0 },
  { id: "PB-12", title: "Confirm and track orders", description: "Share confirmation and status updates after purchase.", priority: "Could have", points: 5, owner: "Member 6", status: "Backlog", sprint: 0 },
  { id: "PB-13", title: "Design for every device", description: "Make the shopping experience responsive across screen sizes.", priority: "Won't have", points: 8, owner: "Team", status: "Backlog", sprint: 0 },
];

const initialScrum: ScrumEntry[] = [
  { initials: "M3", name: "Member 3", role: "Frontend · foundation screens", yesterday: "Completed the registration layout and validation states.", today: "Build the category-first listing and reusable book card.", blocker: "Waiting for the starter book dataset." },
  { initials: "M4", name: "Member 4", role: "Frontend · discovery and details", yesterday: "Mapped the search patterns and detail-page hierarchy.", today: "Design the search surface and first details page.", blocker: "No blocker — reviewing category labels." },
  { initials: "M5", name: "Member 5", role: "Backend · identity and data", yesterday: "Connected registration to the local user store.", today: "Add authentication responses and clear login errors.", blocker: "Need a shared validation-copy convention." },
  { initials: "M6", name: "Member 6", role: "Backend · catalogue and APIs", yesterday: "Created the initial book schema and development records.", today: "Expose the catalogue route and search endpoint.", blocker: "Clarifying availability data with the Product Owner." },
];

const initialRetro = {
  well: ["The team split the foundation into deliverable slices.", "Registration design and identity data aligned early.", "Daily check-ins surfaced API dependencies quickly."],
  improve: ["Agree the error-message pattern before implementing each form.", "Estimate API integration separately from screen design.", "Share sample catalogue data one day earlier."],
  action: ["Create a validation-copy guide — Member 5.", "Review the API contract before each hand-off — Members 4 and 6.", "Schedule a mid-sprint dataset check — Scrum Master."],
};

function priorityClass(priority: Priority) { return priority === "Must have" ? "priority-must" : priority === "Should have" ? "priority-should" : priority === "Could have" ? "priority-could" : "priority-wont"; }

function WorkCard({ story, onMove }: { story: Story; onMove: (id: string, direction: -1 | 1) => void }) {
  const lanes: Status[] = ["To do", "In progress", "Done"];
  const position = lanes.indexOf(story.status);
  return <article className="work-card"><div className="work-top"><span>{story.id}</span><span>{story.points} pts</span></div><h3>{story.title}</h3><p>{story.description}</p><footer className="work-footer"><span className="initial-badge">{story.owner.replace("Member ", "M")}</span><div className="card-movers"><button aria-label={`Move ${story.title} back`} disabled={position === 0} onClick={() => onMove(story.id, -1)}><ArrowLeft size={13} /></button><button aria-label={`Move ${story.title} forward`} disabled={position === lanes.length - 1} onClick={() => onMove(story.id, 1)}><ArrowRight size={13} /></button></div></footer></article>;
}

export default function Home() {
  const [activeView, setActiveView] = useState<View>("overview");
  const [stories, setStories] = useState<Story[]>(initialStories);
  const [query, setQuery] = useState("");
  const [capturing, setCapturing] = useState(false);
  const [newStory, setNewStory] = useState("");
  const [scrumEntries, setScrumEntries] = useState(initialScrum);
  const [retroNotes, setRetroNotes] = useState(initialRetro);
  const [retroDrafts, setRetroDrafts] = useState({ well: "", improve: "", action: "" });
  const [reviewNote, setReviewNote] = useState("");

  const sprintStories = stories.filter((story) => story.sprint === 1);
  const doneStories = sprintStories.filter((story) => story.status === "Done");
  const progressStories = sprintStories.filter((story) => story.status === "In progress");
  const capacity = sprintStories.reduce((sum, story) => sum + story.points, 0);
  const donePoints = doneStories.reduce((sum, story) => sum + story.points, 0);
  const progress = Math.round((donePoints / capacity) * 100);
  const matchingStories = useMemo(() => { const term = query.trim().toLowerCase(); return term ? stories.filter((story) => `${story.id} ${story.title} ${story.description} ${story.owner}`.toLowerCase().includes(term)) : stories; }, [query, stories]);

  const selectView = (view: View) => setActiveView(view);
  const updateStatus = (id: string, status: Status) => setStories((items) => items.map((item) => item.id === id ? { ...item, status } : item));
  const moveStory = (id: string, direction: -1 | 1) => { const lanes: Status[] = ["To do", "In progress", "Done"]; const story = stories.find((item) => item.id === id); if (!story) return; const next = lanes[lanes.indexOf(story.status) + direction]; if (next) { updateStatus(id, next); toast.success(`${story.id} has been shelved under ${next}.`); } };
  const captureStory = () => { const title = newStory.trim(); if (!title) { toast.error("Write a clear story title first."); return; } const id = `PB-${String(stories.length + 1).padStart(2, "0")}`; setStories((items) => [...items, { id, title, description: "Freshly captured story — add acceptance detail during refinement.", priority: "Could have", points: 3, owner: "Unassigned", status: "Backlog", sprint: 0 }]); setNewStory(""); setCapturing(false); toast.success(`${id} added to the product stack.`); };
  const updateScrum = (index: number, field: "yesterday" | "today" | "blocker", value: string) => setScrumEntries((entries) => entries.map((entry, entryIndex) => entryIndex === index ? { ...entry, [field]: value } : entry));
  const addRetro = (column: keyof typeof initialRetro) => { const note = retroDrafts[column].trim(); if (!note) return; setRetroNotes((notes) => ({ ...notes, [column]: [...notes[column], note] })); setRetroDrafts((drafts) => ({ ...drafts, [column]: "" })); };
  const removeRetro = (column: keyof typeof initialRetro, index: number) => setRetroNotes((notes) => ({ ...notes, [column]: notes[column].filter((_, noteIndex) => noteIndex !== index) }));

  const sheetHeading = (title: string, copy: string, kicker: string) => <header className="sheet-heading"><div><div className="meta-label blue">{kicker}</div><h1>{title}</h1><p>{copy}</p></div>{activeView === "backlog" && <button className="blue-button" onClick={() => setCapturing(true)}><Plus size={15} />Capture story</button>}{activeView === "scrum" && <span className="eyebrow-stamp"><Users size={13} />15 minute huddle</span>}</header>;

  const renderOverview = () => <>
    <section className="overview-folio">
      <article className="release-hero"><span className="eyebrow-stamp"><Sparkles size={12} />Sprint 1 · On the shelf</span><h1>Make the first reader journey easy to find.</h1><p>BookHeaven’s foundation release lets a reader register, sign in, browse books, search the catalogue, and inspect a title with confidence.</p><div className="hero-ledger"><span><Target size={13} />{capacity} points selected</span><span><MoveRight size={13} />10 working days</span><span><BookOpen size={13} />Foundation release</span></div></article>
      <aside className="live-index"><header className="index-title"><div className="meta-label" style={{ color: "#b7c3ff" }}>Live index</div><h2>Sprint at a glance</h2></header><div className="index-list"><div className="index-row"><span>Completed</span><strong>{doneStories.length}</strong></div><div className="index-row"><span>In progress</span><strong>{progressStories.length}</strong></div><div className="index-row"><span>Ready next</span><strong>{sprintStories.filter((story) => story.status === "To do").length}</strong></div><div className="index-row"><span>Outside sprint</span><strong>{stories.length - sprintStories.length}</strong></div></div><footer className="index-footer"><span>{progress}% of capacity proved</span><ChevronRight size={15} /></footer></aside>
    </section>
    <section className="metric-tape" aria-label="Sprint measures"><div className="tape-cell"><div className="meta-label">Product stack</div><div className="tape-value">{stories.length}</div><div className="tape-note">stories catalogued</div></div><div className="tape-cell"><div className="meta-label">Proved</div><div className="tape-value">{donePoints}</div><div className="tape-note">points accepted</div></div><div className="tape-cell"><div className="meta-label">In motion</div><div className="tape-value">{progressStories.length}</div><div className="tape-note">active pieces of work</div></div><div className="tape-cell"><div className="meta-label">Target</div><div className="tape-value">{capacity}</div><div className="tape-note">points in this sprint</div></div></section>
    <section className="folio-spread"><article className="catalogue-panel"><header className="panel-head"><div><div className="meta-label red">Today’s reading list</div><h2>Work that unlocks the shelf</h2></div><button className="panel-link" onClick={() => selectView("board")}>Open workboard <ArrowUpRight size={14} /></button></header><div className="shelf-list">{sprintStories.filter((story) => story.status !== "Done").map((story, index) => <div className="shelf-row" key={story.id}><span className={`accession ${story.status === "In progress" ? "red" : index === 0 ? "" : "green"}`}>{story.id.slice(-2)}</span><div><div className="shelf-story">{story.title}</div><div className="shelf-meta">{story.owner} · {story.points} points</div></div><span className="shelf-state">{story.status}</span></div>)}</div></article><article className="catalogue-panel"><header className="panel-head"><div><div className="meta-label blue">Release condition</div><h2>Done means dependable</h2></div></header><div className="done-rubric"><p>Every item needs the same simple proof before it can leave the working stack.</p><div className="done-checks"><span><CheckCircle2 size={15} />Reviewed and merged</span><span><CheckCircle2 size={15} />Tested without critical bugs</span><span><CheckCircle2 size={15} />Responsive interface</span><span><CheckCircle2 size={15} />Accepted in review</span></div></div><div className="progress-figure"><div className="stamp-progress"><div><strong>{progress}%</strong><span>proved</span></div></div><div className="progress-legend"><div className="progress-line"><span>Done</span><strong>{doneStories.length} stories</strong></div><div className="progress-line"><span>Active</span><strong>{progressStories.length} stories</strong></div><div className="progress-line"><span>Waiting</span><strong>{sprintStories.filter((story) => story.status === "To do").length} story</strong></div></div></div></article></section>
  </>;

  const renderBacklog = () => <>
    {sheetHeading("The product stack, in reading order.", "Thirteen user stories form BookHeaven’s delivery catalogue. Change a status as the team discovers what deserves the next shelf.", "BookHeaven / Product stack")}
    <div className="toolbar"><label className="search-field"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a story, owner, or story code..." /></label><button className="outline-button" onClick={() => setQuery("")}><Filter size={14} />Clear filter</button></div>
    {capturing && <div className="story-capture"><input autoFocus value={newStory} onChange={(event) => setNewStory(event.target.value)} onKeyDown={(event) => event.key === "Enter" && captureStory()} placeholder="e.g. Let readers compare two editions" /><button className="blue-button" onClick={captureStory}><Plus size={14} />File story</button><button className="icon-square" aria-label="Close capture field" onClick={() => setCapturing(false)}><X size={15} /></button></div>}
    <section className="ledger"><header className="ledger-head"><span>Code</span><span>Reader story</span><span>Priority</span><span>Pts</span><span>Owner</span><span>Shelf state</span></header>{matchingStories.map((story) => <article className="ledger-row" key={story.id}><span className="ledger-id">{story.id}</span><div><div className="ledger-title">{story.title}</div><div className="ledger-copy">{story.description}</div></div><span className={`priority-stamp ${priorityClass(story.priority)}`}>{story.priority}</span><span className="ledger-points">{story.points}</span><span className="ledger-owner">{story.owner}</span><select className="ledger-status" aria-label={`Update ${story.title} status`} value={story.status} onChange={(event) => updateStatus(story.id, event.target.value as Status)}><option>Backlog</option><option>To do</option><option>In progress</option><option>Done</option></select></article>)}{!matchingStories.length && <div className="empty-ledger">No matching card was found in the stack. Adjust the filter and try again.</div>}</section>
  </>;

  const renderBoard = () => { const lanes: Status[] = ["To do", "In progress", "Done"]; return <><section className="sprint-sheet"><article className="sprint-callout"><div className="meta-label" style={{ color: "#cfd9ff" }}>Working shelf / Sprint 1</div><h1>Keep the reader journey moving.</h1><p>Shift each selected story from intention to proof without losing the reason it matters to a future BookHeaven reader.</p></article><aside className="capacity-card"><div className="meta-label">Capacity proved</div><strong>{donePoints}/{capacity}</strong><p>story points accepted so far</p></aside></section><section className="board-shelves" aria-label="BookHeaven sprint workboard">{lanes.map((lane) => { const laneStories = sprintStories.filter((story) => story.status === lane); return <article className="board-shelf" data-lane={lane} key={lane}><header className="shelf-tab"><span>{lane}</span><strong className="shelf-count">{laneStories.length}</strong></header><div className="work-cards">{laneStories.map((story) => <WorkCard key={story.id} story={story} onMove={moveStory} />)}{!laneStories.length && <p className="empty-shelf">This shelf is clear.</p>}</div></article>; })}</section></> };

  const renderScrum = () => <>{sheetHeading("The daily huddle, written plainly.", "Keep the working conversation short: what moved, what comes next, and what needs an unblock before the next shelf check.", "BookHeaven / daily huddle")}<section className="scrum-ledger">{scrumEntries.map((entry, index) => <article className="scrum-row" key={entry.initials}><aside className="scrum-person"><span className="person-code">{entry.initials}</span><div className="person-name">{entry.name}</div><div className="person-role">{entry.role}</div></aside><label className="scrum-cell"><span className="meta-label">Yesterday</span><textarea value={entry.yesterday} onChange={(event) => updateScrum(index, "yesterday", event.target.value)} /></label><label className="scrum-cell"><span className="meta-label">Today</span><textarea value={entry.today} onChange={(event) => updateScrum(index, "today", event.target.value)} /></label><label className="scrum-cell"><span className="meta-label">Needs attention</span><textarea value={entry.blocker} onChange={(event) => updateScrum(index, "blocker", event.target.value)} /></label></article>)}<footer className="scrum-actions"><button className="blue-button" onClick={() => toast.success("The daily huddle has been filed for the team.")}><Send size={14} />File huddle notes</button></footer></section></>;

  const renderReview = () => <><section className="proof-banner"><div><span className="eyebrow-stamp">Sprint proof</span><h1>Show the work a reader can now trust.</h1><p>A successful review is a simple evidence sheet: demonstrate the reader journey, identify what is accepted, and take the next learning into the product stack.</p></div><div className="proof-number"><strong>{doneStories.length}</strong><span>stories ready to show</span></div></section><section className="proof-spread"><article className="proof-panel"><header className="proof-panel-head"><div className="meta-label red">Accepted work</div><h2>What can be demonstrated</h2></header><div className="proof-list">{doneStories.map((story) => <div className="proof-list-item" key={story.id}><CheckCircle2 size={17} />{story.id} · {story.title}</div>)}{!doneStories.length && <div className="proof-list-item">Nothing has been accepted yet.</div>}</div><div className="proof-note"><input value={reviewNote} onChange={(event) => setReviewNote(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && reviewNote.trim()) { toast.success("The review observation is filed."); setReviewNote(""); } }} placeholder="Add a crisp review observation..." /><button className="icon-square" aria-label="File review observation" onClick={() => { if (reviewNote.trim()) { toast.success("The review observation is filed."); setReviewNote(""); } }}><Plus size={15} /></button></div></article><article className="proof-panel"><header className="proof-panel-head"><div className="meta-label blue">Evidence prompt</div><h2>Demo sequence</h2></header><div className="proof-checks"><div className="proof-check"><Check size={16} />A reader can open an account.</div><div className="proof-check"><Check size={16} />A reader can sign in with useful validation.</div><div className="proof-check"><Check size={16} />Books can be browsed by category.</div><div className="proof-check"><Check size={16} />A selected title yields useful details.</div><div className="proof-check"><Check size={16} />The Product Owner names the acceptance decision.</div></div></article></section></>;

  const retroColumns: { key: keyof typeof initialRetro; kicker: string; title: string; cls: string }[] = [{ key: "well", kicker: "Keep", title: "Worth repeating", cls: "keep" }, { key: "improve", kicker: "Notice", title: "Worth changing", cls: "notice" }, { key: "action", kicker: "Commit", title: "Next experiment", cls: "commit" }];
  const renderRetro = () => <>{sheetHeading("Field notes for the next chapter.", "Close the sprint with concrete observations. Keep the good working patterns visible, name the friction, and write the smallest next experiment.", "BookHeaven / reflection")}<section className="notes-spread">{retroColumns.map(({ key, kicker, title, cls }) => <article className={`note-column ${cls}`} key={key}><header className="note-header"><div className="meta-label">{kicker}</div><h2>{title}</h2></header><div className="note-stack">{retroNotes[key].map((note, index) => <div className="note-slip" key={`${note}-${index}`}><span>{note}</span><button onClick={() => removeRetro(key, index)} aria-label={`Remove note ${index + 1}`}><X size={14} /></button></div>)}</div><div className="add-slip"><input value={retroDrafts[key]} onChange={(event) => setRetroDrafts((drafts) => ({ ...drafts, [key]: event.target.value }))} onKeyDown={(event) => event.key === "Enter" && addRetro(key)} placeholder="Add a field note..." /><button aria-label={`Add ${title} note`} onClick={() => addRetro(key)}><Plus size={16} /></button></div></article>)}</section></>;

  const renderPage = () => activeView === "overview" ? renderOverview() : activeView === "backlog" ? renderBacklog() : activeView === "board" ? renderBoard() : activeView === "scrum" ? renderScrum() : activeView === "review" ? renderReview() : renderRetro();

  return <main className="folio-app"><section className="folio-wrap"><header className="catalogue-masthead"><div className="identity-lockup"><div className="catalogue-mark"><img src="/manus-storage/bookheaven-catalogue-mark_9ec01724.png" alt="BookHeaven catalogue tab mark" /></div><div><div className="wordmark">BookHeaven<span className="wordmark-dot">.</span></div><div className="wordmark-sub">Online bookstore / sprint folio</div></div></div><div className="masthead-sprint"><div><span className="meta-label">Shelf</span><strong>Sprint 1</strong></div><div><span className="meta-label">Length</span><strong>10 days</strong></div><div><span className="meta-label">Status</span><strong>On the page</strong></div></div><div className="masthead-actions"><button className="outline-button" onClick={() => toast.message("Six BookHeaven teammates are assigned across the sprint.")}><Users size={15} />Team 6</button><button className="stamp-button" onClick={() => toast.message("Sign-in can be connected when the dashboard is backed by a shared project database.")}><ArrowUpRight size={14} />Sign in</button></div></header><nav className="chapter-strip" aria-label="Workspace chapters">{navItems.map((item) => { const Icon = item.icon; return <button className={`chapter-tab ${activeView === item.id ? "active" : ""}`} key={item.id} onClick={() => selectView(item.id)}><span className="chapter-number">{item.chapter}</span><Icon size={15} strokeWidth={1.8} />{item.short}</button>; })}</nav><section className="folio-page" key={activeView}>{renderPage()}</section></section></main>;
}
