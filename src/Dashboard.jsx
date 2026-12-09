import { useRef, useState } from 'react';
import { useWeddingExperience } from './contexts/WeddingExperienceContext';

const views = ['All', 'Accepted', 'Declined', 'Duplicates'];
const matchesView = (row, view) => view === 'All'
  || (view === 'Accepted' && row.attendance === 'yes')
  || (view === 'Declined' && row.attendance === 'no')
  || (view === 'Duplicates' && row.possible_duplicate);

function csvCell(value) {
  const raw = String(value ?? '');
  const text = /^[\s]*[=+@-]|^[\t\r\n]/.test(raw) ? "'" + raw : raw;
  return '"' + text.replaceAll('"', '""') + '"';
}

function download(rows) {
  const csv = [
    ['Guest name', 'Attendance', 'Attendees', 'Message', 'Submitted at', 'Possible duplicate'],
    ...rows.map((row) => [row.full_name, row.attendance, row.attendance === 'yes' ? row.guest_count : 0,
      row.message, row.created_at, row.possible_duplicate ? 'Yes' : 'No']),
  ].map((row) => row.map(csvCell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'wedding-rsvp.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export default function Dashboard() {
  const { identity } = useWeddingExperience();
  const [rows, setRows] = useState(null);
  const [query, setQuery] = useState('');
  const [view, setView] = useState('All');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const credentials = useRef(null);
  const pending = useRef(false);

  async function load(action, input = credentials.current, id) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    let changed = false;
    try {
      const { supabase, weddingSlug } = await import('./lib/supabase');
      if (!supabase) {
        setError('The dashboard is unavailable in this preview.');
        return;
      }
      const params = {
        p_wedding_slug: weddingSlug || identity.slug,
        p_username: input.username,
        p_password: input.password,
      };
      if (action) {
        const result = await supabase.rpc('manage_duplicate_rsvp', { ...params, p_action: action, p_submission_id: id });
        if (result.error) throw result.error;
        changed = true;
      }
      const result = await supabase.rpc('get_wedding_rsvp_dashboard', params);
      if (result.error) throw result.error;
      credentials.current = input;
      setRows(result.data ?? []);
    } catch {
      setError(changed ? 'The update was saved. Refresh the responses to see the current list.'
        : action ? 'The response could not be updated. Please try again.'
          : 'Could not load responses. Check your credentials and try again.');
    } finally {
      setBusy(false);
      pending.current = false;
    }
  }

  return <main className="dashboard section-pad">
    <div className="wrap">
      <header><div><p className="eyebrow">Private dashboard · {identity.coupleNames}</p><h1>Guest RSVPs</h1></div>
        <a className="text-link" href={import.meta.env.BASE_URL}>Back to invitation</a></header>
      {rows === null ? <form className="dashboard-login" aria-busy={busy} onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        void load(null, { username: String(data.get('username')).trim(), password: String(data.get('password')) });
      }}>
        <label>Username<input name="username" autoComplete="username" required /></label>
        <label>Password<input name="password" autoComplete="current-password" type="password" required /></label>
        <button className="button filled" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form> : <>
        <dl className="dashboard-totals">
          {views.map((label) => <div key={label}><dt>{label} {label === 'All' ? 'responses' : ''}</dt><dd>{rows.filter((row) => matchesView(row, label)).length}</dd></div>)}
          <div><dt>Confirmed attendees</dt><dd>{rows.reduce((sum, row) => sum + (row.attendance === 'yes' && !row.possible_duplicate ? row.guest_count : 0), 0)}</dd></div>
        </dl>
        <p>Confirmed attendees exclude responses flagged for duplicate review.</p>
        <div className="dashboard-tools">
          <label>Search guest name<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <label>Filter responses<select value={view} onChange={(event) => setView(event.target.value)}>
            {views.map((label) => <option key={label}>{label}</option>)}
          </select></label>
          <button type="button" className="button" onClick={() => void load(null)} disabled={busy}>Refresh</button>
          <button type="button" className="button" onClick={() => download(rows)} disabled={!rows.length}>Download CSV</button>
          <button type="button" className="button" disabled={busy} onClick={() => {
            credentials.current = null;
            setRows(null); setQuery(''); setView('All'); setError('');
          }}>Sign out</button>
        </div>
        <ul className="dashboard-list">
          {rows.filter((row) => matchesView(row, view) && row.full_name.toLowerCase().includes(query.trim().toLowerCase()))
            .map((row) => <li key={row.id}>
              <h2>{row.full_name}</h2>
              <p className="eyebrow">{row.attendance === 'yes' ? `Attending · ${row.guest_count}` : 'Declined'}</p>
              {row.message && <p className="guest-message">{row.message}</p>}
              {row.possible_duplicate && <div className="duplicate"><p>Possible duplicate name</p>
                <button type="button" className="button" disabled={busy} onClick={() => {
                  if (confirm('Keep this response and remove the other responses under the same name?')) void load('keep', credentials.current, row.id);
                }}>Keep this response</button>
                <button type="button" className="button" disabled={busy} onClick={() => {
                  if (confirm('Remove this response?')) void load('remove', credentials.current, row.id);
                }}>Remove</button></div>}
            </li>)}
        </ul>
        {!rows.some((row) => matchesView(row, view) && row.full_name.toLowerCase().includes(query.trim().toLowerCase())) && <p>No matching responses.</p>}
      </>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  </main>;
}
