"use client";

import { useState } from "react";
import { AlertTriangle, CalendarDays, Check, PencilLine, Trash2 } from "lucide-react";
import type { Deposit } from "@/types/savings";
import { formatPeso } from "@/lib/savings";
import Modal from "@/components/Modal";

interface DepositModalProps {
  number: number;
  deposit?: Deposit;
  onClose: () => void;
  onSave: (deposit: Deposit) => void;
  onRemove: (number: number, reason: string) => void;
  notify: (message: string) => void;
}

function todayString() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export default function DepositModal({ number, deposit, onClose, onSave, onRemove, notify }: DepositModalProps) {
  const [editing, setEditing] = useState(!deposit);
  const [date, setDate] = useState(deposit?.date ?? todayString());
  const [notes, setNotes] = useState(deposit?.notes ?? "");
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const [removeReason, setRemoveReason] = useState("");

  const save = () => {
    if (!date) {
      notify("Choose a deposit date to continue.");
      return;
    }
    onSave({ number, amount: number, date, notes: notes.trim() });
  };
  const remove = () => {
    const reason = removeReason.trim();
    if (!reason) {
      notify("Enter a reason before removing this deposit.");
      return;
    }
    onRemove(number, reason);
  };

  return (
    <Modal title={deposit ? (editing ? "Edit your deposit" : "Deposit details") : "Mark a number complete"} onClose={onClose}>
      <div className="deposit-highlight">
        <div><span className="eyebrow">{deposit ? "CHALLENGE NUMBER" : "YOUR NEXT SAVING"}</span><strong>#{number}</strong></div>
        <div className="amount-value">{formatPeso(number)}</div>
      </div>
      {editing ? (
        <div className="form-stack">
          <label className="field-label" htmlFor="deposit-date">Date of deposit</label>
          <div className="input-with-icon"><CalendarDays size={17} /><input id="deposit-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required /></div>
          <label className="field-label" htmlFor="deposit-notes">Notes <span className="optional">(optional)</span></label>
          <textarea id="deposit-notes" rows={3} maxLength={240} placeholder="Add a little context for this deposit..." value={notes} onChange={(event) => setNotes(event.target.value)} />
          <div className="modal-actions">
            <button className="button button-secondary" onClick={deposit ? () => setEditing(false) : onClose}>Cancel</button>
            <button className="button button-primary" onClick={save}><Check size={17} /> {deposit ? "Save changes" : "Confirm deposit"}</button>
          </div>
        </div>
      ) : (
        <>
          <div className="detail-list">
            <div><span>Deposited amount</span><strong>{formatPeso(deposit!.amount)}</strong></div>
            <div><span>Deposit date</span><strong>{new Date(`${deposit!.date}T00:00:00`).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" })}</strong></div>
            {deposit!.notes && <div className="detail-notes"><span>Notes</span><p>{deposit!.notes}</p></div>}
          </div>
          {confirmingRemove ? (
            <div className="remove-confirm">
              <div className="remove-warning"><AlertTriangle size={18} /><span>Remove this deposit? Number {number} will be available again.</span></div>
              <label className="remove-reason-label" htmlFor="remove-reason">Reason for removal <span className="required-field">(required)</span></label>
              <textarea
                id="remove-reason"
                className="remove-reason-input"
                rows={2}
                maxLength={240}
                placeholder="Why are you removing this deposit?"
                value={removeReason}
                onChange={(event) => setRemoveReason(event.target.value)}
                required
              />
              <div className="modal-actions">
                <button className="button button-secondary" onClick={() => { setConfirmingRemove(false); setRemoveReason(""); }}>Keep deposit</button>
                <button className="button button-danger" onClick={remove} disabled={!removeReason.trim()}><Trash2 size={16} /> Remove it</button>
              </div>
            </div>
          ) : (
            <div className="modal-actions">
              <button className="button button-secondary" onClick={onClose}>Close</button>
              <button className="button button-secondary" onClick={() => setEditing(true)}><PencilLine size={16} /> Edit deposit</button>
              <button className="button button-danger" onClick={() => setConfirmingRemove(true)}><Trash2 size={16} /> Remove deposit</button>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
