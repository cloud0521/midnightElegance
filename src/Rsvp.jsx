import { useEffect, useRef, useState } from 'react';
import { Check, Send, X } from 'lucide-react';
import { dateLabel } from './utils/date';
import { Flourish, Foil, StationeryDivider, StationeryFrame } from './FinalOrnaments';
import { useStationeryMotion } from './utils/useStationeryMotion';

const attendanceLabels = { yes: 'Yes, I will be there!', no: 'No, I’m unable to come.' };
const useSupabase = import.meta.env.VITE_RSVP_PROVIDER === 'supabase';

function guestChoices(config) {
  const reserved = Math.max(1, Math.min(10, Math.floor(Number(config.defaultReservedSeats) || 1)));
  const allowed = config.allowPlusOne ? 10 : reserved;
  const options = config.questions.find(({ id }) => id === 'guest-count')?.options ?? [];
  const counts = [...new Set(options.map(({ value }) => Number(value)))]
    .filter((count) => Number.isInteger(count) && count >= 1 && count <= allowed)
    .sort((a, b) => a - b);
  return counts.length ? counts : [reserved];
}

function AdaptiveField({ shown, children }) {
  return <div className="reply-adaptive" data-shown={shown} inert={!shown} aria-hidden={!shown}>
    <div className="reply-adaptive-inner">{children}</div>
  </div>;
}

export default function Rsvp({ identity, config, active, revealed, prompted }) {
  const { root, motion: stationeryMotion } = useStationeryMotion(active, revealed);
  const [popup, setPopup] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const dialog = useRef(null);
  const heading = useRef(null);
  const inlineHeight = useRef(0);
  const draft = useRef({ name: '', message: '', guests: [] });
  const motion = (id) => prompted.current ? {} : stationeryMotion(id);
  const [attendance, setAttendance] = useState('');
  const choices = guestChoices(config);
  const [seatSelection, setSeatSelection] = useState(Number(config.defaultReservedSeats));
  const seats = choices.includes(seatSelection) ? seatSelection : choices[0];
  const [status, setStatus] = useState({ kind: 'idle' });
  const pending = useRef(false);
  const sheetAttempt = useRef(null);
  const attendanceOptions = config.questions.find(({ id }) => id === 'attendance')?.options ?? [];
  const deadline = config.deadline ? new Date(config.deadline).getTime() : Infinity;
  const deadlineLabel = Number.isFinite(deadline) ? dateLabel(config.deadline) : '';
  const inlineDeadline = deadlineLabel ? (config.intro ?? '').indexOf(deadlineLabel) : -1;
  const closed = Date.now() > deadline;
  const attending = attendance === 'yes';
  const busy = status.kind === 'loading';

  useEffect(() => {
    if (!active || closed || prompted.current || interacted || location.hash === '#rsvp') return;
    const timer = setTimeout(() => {
      if (location.hash === '#rsvp' || Date.now() > deadline) return;
      inlineHeight.current = root.current.getBoundingClientRect().height;
      prompted.current = true;
      setPopup(true);
    }, 3200);
    return () => clearTimeout(timer);
  }, [active, closed, deadline, interacted, prompted, root]);

  useEffect(() => {
    if (!popup) return;
    const modal = dialog.current;
    const previousOverflow = document.body.style.overflow;
    modal.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      if (modal.open) modal.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [popup]);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!active || !viewport) return;

    const modal = popup ? dialog.current : null;
    const container = modal ?? root.current;
    let frame;
    function keepFieldVisible() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const top = viewport.offsetTop;
        const height = viewport.height;
        const layoutHeight = document.documentElement.clientHeight;
        const keyboardInset = viewport.scale === 1 && height < layoutHeight - 80;
        if (modal) {
          modal.style.setProperty('--rsvp-viewport-top', keyboardInset ? `${top}px` : '');
          modal.style.setProperty('--rsvp-viewport-height', keyboardInset ? `${height}px` : '');
          modal.style.setProperty('--rsvp-viewport-bottom', keyboardInset ? `${layoutHeight - top - height}px` : '');
        }

        const field = document.activeElement;
        if (!keyboardInset || !container.contains(field) || !field.matches('input[type="text"], input:not([type]), textarea')) return;

        const modalBounds = modal?.getBoundingClientRect();
        const fieldBounds = field.getBoundingClientRect();
        const visibleBottom = Math.min(top + height, modalBounds?.bottom ?? Infinity) - 16;
        const visibleTop = Math.max(top, modalBounds?.top ?? top) + 12;
        const delta = fieldBounds.bottom > visibleBottom
          ? fieldBounds.bottom - visibleBottom
          : Math.min(0, fieldBounds.top - visibleTop);
        if (Math.abs(delta) > 1) (modal ?? window).scrollBy({ top: delta, behavior: 'instant' });
      });
    }

    viewport.addEventListener('resize', keepFieldVisible);
    viewport.addEventListener('scroll', keepFieldVisible);
    container.addEventListener('focusin', keepFieldVisible);
    keepFieldVisible();
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener('resize', keepFieldVisible);
      viewport.removeEventListener('scroll', keepFieldVisible);
      container.removeEventListener('focusin', keepFieldVisible);
      modal?.style.removeProperty('--rsvp-viewport-top');
      modal?.style.removeProperty('--rsvp-viewport-height');
      modal?.style.removeProperty('--rsvp-viewport-bottom');
    };
  }, [active, popup, root]);

  function submitAgain() {
    sheetAttempt.current = null;
    setStatus({ kind: 'idle' });
    heading.current?.focus();
  }

  async function submit(event) {
    event.preventDefault();
    if (pending.current || Date.now() > deadline) return;
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get('name') ?? '').trim();
    const guests = fields.getAll('guest').map((item) => String(item).trim());
    const note = String(fields.get('message') ?? '').trim();
    // Include accompanying names in the existing optional message column.
    const message = [guests.length && `Additional attendees: ${guests.join(', ')}`, note].filter(Boolean).join('\n\n');
    if (!name || guests.length !== seats - 1 || guests.some((guest) => !guest)) {
      setStatus({ kind: 'error', text: 'Please enter each attendee’s name.' });
      return;
    }
    if (message.length > 2000) {
      setStatus({ kind: 'message-error', text: 'Please shorten your message to keep it under 2,000 characters including additional guest names.' });
      return;
    }

    pending.current = true;
    setStatus({ kind: 'loading' });
    try {
      if (!useSupabase) {
        const payload = { guestNames: [name, ...guests], attendance: attending ? 'accept' : 'decline', message: note, website: String(fields.get('website') ?? '') };
        const fingerprint = JSON.stringify(payload);
        if (sheetAttempt.current?.fingerprint !== fingerprint) {
          sheetAttempt.current = { fingerprint, requestId: crypto.randomUUID() };
        }
        const response = await fetch('/api/rsvp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, requestId: sheetAttempt.current.requestId }),
        });
        const result = await response.json();
        if (!response.ok || result.ok !== true) {
          setStatus({ kind: 'error', text: result.message || 'We couldn’t save your response. Please try again.' });
          return;
        }
        setStatus({ kind: 'success', text: attending ? config.confirmation.accepted : config.confirmation.declined });
        return;
      }
      const { supabase, weddingSlug } = await import('./lib/supabase');
      if (!supabase) {
        setStatus({ kind: 'error', text: 'RSVP is unavailable in this preview.' });
        return;
      }
      const { error } = await supabase.rpc('submit_wedding_rsvp', {
        p_wedding_slug: weddingSlug || identity.slug,
        p_full_name: name,
        p_attendance: attendance,
        p_guest_count: seats,
        p_message: message || null,
      });
      if (error) throw error;
      setStatus({ kind: 'success', text: attending ? config.confirmation.accepted : config.confirmation.declined });
    } catch {
      setStatus({ kind: 'error', text: 'We couldn’t save your response. Please try again.' });
    } finally {
      pending.current = false;
    }
  }

  const card = <div className="stationery-sheet" onFocus={() => setInteracted(true)}>
      <StationeryFrame clipped />
      <Flourish section="rsvp" corner="top-left" width={255} height={221} motion={motion('rsvp-floral-top')} />
      <Flourish section="rsvp" corner="bottom-right" width={276} height={243} motion={motion('rsvp-floral-bottom')} />
      <header className="stationery-heading" {...motion('rsvp-heading')}>
        <p>RSVP</p><h2 id="rsvp-heading" ref={heading} tabIndex={-1}>Will you be joining us?</h2><StationeryDivider />
        {config.intro && <div className="reply-intro">{inlineDeadline < 0 ? config.intro : <>
          {config.intro.slice(0, inlineDeadline)}<time dateTime={config.deadline}>{deadlineLabel}</time>
          {config.intro.slice(inlineDeadline + deadlineLabel.length)}
        </>}</div>}
        {deadlineLabel && inlineDeadline < 0 && <div className="reply-deadline">Please reply by <time dateTime={config.deadline}>{deadlineLabel}</time>.</div>}
        {config.policyText && <p className="reply-policy">{config.policyText}</p>}
      </header>
      <div className="reply-content" {...motion('rsvp-form')}>
        {status.kind === 'success' ? <div className="rsvp-success">
          <div role="status"><Check size={22} aria-hidden="true" />
            <h3>Thank you for replying.</h3><p>{status.text}</p>
          </div>
          {!closed && <button type="button" className="reply-submit" onClick={submitAgain}>Submit again</button>}
        </div>
          : closed ? <p className="reply-closed">Online RSVPs are closed. Please contact the couple directly about your plans.</p>
            : <form onSubmit={submit} aria-busy={busy}>
              <fieldset disabled={busy} className="reply-fields">
                <legend className="sr-only">Your RSVP</legend>
                {!useSupabase && <input type="text" name="website" tabIndex={-1} autoComplete="off" hidden />}
                <fieldset className="reply-attendance"><legend>Will you attend?</legend>
                  {attendanceOptions.map(({ value, label }) => <label className="reply-option" key={value}>
                    <input type="radio" name="attendance" value={value} checked={attendance === value} required
                      onChange={() => setAttendance(value)} />
                    <span>{attendanceLabels[value] || label}</span>
                  </label>)}
                </fieldset>
                <div className="reply-guests">
                  <label className="reply-field">Number of guests
                    <select name="seats" value={seats} onChange={(event) => setSeatSelection(Number(event.target.value))}>
                      {choices.map((count) => <option key={count} value={count}>{count}</option>)}
                    </select>
                  </label>
                  <label className="reply-field">{config.nameLabel}
                    <input name="name" autoComplete="name" maxLength={160} required pattern=".*\S.*" placeholder={config.namePlaceholder}
                      defaultValue={draft.current.name} onChange={(event) => { draft.current.name = event.target.value; }} />
                  </label>
                  {Array.from({ length: Math.max(...choices) - 1 }, (_, index) => {
                    const shown = index + 2 <= seats;
                    return <AdaptiveField key={index} shown={shown}>
                      <label className="reply-field">Guest {index + 2} full name
                        <input name="guest" disabled={!shown} required={shown} maxLength={160} pattern=".*\S.*"
                          defaultValue={draft.current.guests[index]} onChange={(event) => { draft.current.guests[index] = event.target.value; }} />
                      </label>
                    </AdaptiveField>;
                  })}
                </div>
                {config.allowGuestMessage && <label className="reply-field reply-message">{config.messageLabel} <span>(optional)</span>
                  <textarea name="message" rows={3} maxLength={2000} placeholder={config.messagePlaceholder}
                    defaultValue={draft.current.message} onChange={(event) => { draft.current.message = event.target.value; }}
                    aria-invalid={status.kind === 'message-error' || undefined}
                    aria-describedby={status.kind === 'message-error' ? 'reply-message-error' : undefined} />
                  {status.kind === 'message-error' && <span className="reply-error" id="reply-message-error" role="alert">{status.text}</span>}
                </label>}
                <div className="reply-submit-area">
                  <button className="reply-submit" type="submit" disabled={busy}><Foil />
                    <Send size={15} strokeWidth={1.45} aria-hidden="true" /><span>{busy ? 'Sending…' : 'Send RSVP'}</span>
                  </button>
                  {status.kind === 'error' && <p className="reply-error" role="alert">{status.text}</p>}
                </div>
              </fieldset>
            </form>}
      </div>
    </div>;

  return <>
    <section ref={root} id="rsvp" className="final-stationery rsvp-stationery"
      aria-labelledby={popup ? undefined : 'rsvp-heading'} style={popup ? { minHeight: inlineHeight.current } : undefined}>
      {!popup && card}
    </section>
    <dialog className="rsvp-popup final-stationery rsvp-stationery" ref={dialog} aria-labelledby="rsvp-heading"
      onClose={(event) => { if (!event.currentTarget.open) setPopup(false); }}>
      {popup && <>
        <button type="button" className="rsvp-popup-close" aria-label="Close RSVP" autoFocus onClick={() => dialog.current.close()}>
          <X size={21} aria-hidden="true" />
        </button>
        {card}
      </>}
    </dialog>
  </>;
}

